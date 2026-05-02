import { motion } from 'framer-motion'
import {
  ArrowLeft,
  FileUp,
  Loader2,
  Lock,
  MessageSquare,
  Send,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCallback, useRef, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { apiFetch } from '../../lib/api'

type Source = { file_name: string; page: number; snippet: string }

type ChatMsg = {
  role: 'user' | 'assistant'
  content: string
  sources?: Source[]
  cached?: boolean
}

function parseSseBuffer(buf: string): { events: unknown[]; rest: string } {
  const events: unknown[] = []
  const parts = buf.split('\n\n')
  const rest = parts.pop() ?? ''
  for (const part of parts) {
    const line = part.trim()
    if (!line.startsWith('data:')) continue
    const payload = line.slice(5).trim()
    try {
      events.push(JSON.parse(payload))
    } catch {
      /* ignore */
    }
  }
  return { events, rest }
}

export function DemoPage() {
  const { token, user, loading: authLoading, login, register, logout } = useAuth()
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)

  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState<string | null>(null)

  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () =>
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }))

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    try {
      if (tab === 'login') await login(email, password)
      else await register(email, password)
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed')
    }
  }

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length || !token) return
    setUploadMsg(null)
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', files[0])
      const res = await apiFetch('/upload', { method: 'POST', token, body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error((data as { detail?: string }).detail ?? 'Upload failed')
      setUploadMsg(
        `Indexed ${(data as { chunks?: number }).chunks ?? 0} chunks from ${(data as { file_name?: string }).file_name ?? files[0].name}`,
      )
    } catch (err) {
      setUploadMsg(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const runQuery = useCallback(async () => {
    const q = input.trim()
    if (!q || !token || streaming) return
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: q }])
    setStreaming(true)
    scrollToBottom()

    abortRef.current?.abort()
    abortRef.current = new AbortController()

    let assistant = ''
    let sources: Source[] | undefined
    let cached: boolean | undefined

    try {
      const debugTrace =
        import.meta.env.DEV || import.meta.env.VITE_DEBUG_RAG === 'true'
      const res = await apiFetch('/query', {
        method: 'POST',
        token,
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ query: q, ...(debugTrace ? { debug: true } : {}) }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error((err as { detail?: string }).detail ?? `Request failed (${res.status})`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      let buffer = ''

      setMessages((m) => [...m, { role: 'assistant', content: '' }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const { events, rest } = parseSseBuffer(buffer)
        buffer = rest

        for (const ev of events) {
          const e = ev as {
            type?: string
            content?: string
            sources?: Source[]
            cached?: boolean
          }
          if (e.type === 'debug') {
            console.debug('[RAG]', ev)
          }
          if (e.type === 'sources') {
            sources = e.sources
            cached = e.cached
          }
          if (e.type === 'token' && e.content) {
            assistant += e.content
            setMessages((m) => {
              const copy = [...m]
              const last = copy[copy.length - 1]
              if (last?.role === 'assistant') {
                copy[copy.length - 1] = {
                  ...last,
                  content: assistant,
                  sources,
                  cached,
                }
              }
              return copy
            })
            scrollToBottom()
          }
          if (e.type === 'error') {
            throw new Error((e as { message?: string }).message ?? 'Stream error')
          }
        }
      }

      setMessages((m) => {
        const copy = [...m]
        const last = copy[copy.length - 1]
        if (last?.role === 'assistant') {
          copy[copy.length - 1] = {
            ...last,
            content: assistant || last.content || 'No response.',
            sources,
            cached,
          }
        }
        return copy
      })
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      const msg = err instanceof Error ? err.message : 'Query failed'
      setMessages((m) => {
        const copy = [...m]
        const last = copy[copy.length - 1]
        if (last?.role === 'assistant' && !last.content.trim()) copy.pop()
        return [...copy, { role: 'assistant', content: `Error: ${msg}` }]
      })
    } finally {
      setStreaming(false)
      scrollToBottom()
    }
  }, [input, token, streaming])

  return (
    <div className="min-h-[calc(100vh-52px)] px-4 py-10 md:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to portfolio
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.25fr]"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Production-style RAG workspace
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white md:text-4xl">
              AI Demo — multi-tenant retrieval
            </h1>
            <p className="mt-4 text-zinc-400">
              Upload a PDF, ask questions, and get streamed answers with cited sources. Each account
              is isolated via JWT and Qdrant metadata filters; repeat queries can be served from
              Redis for lower latency.
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: Shield,
                  title: 'JWT multi-tenancy',
                  body: 'Vectors carry user_id; retrieval never crosses tenants.',
                },
                {
                  icon: Zap,
                  title: 'Redis caching',
                  body: 'Identical prompts reuse cached completions when enabled.',
                },
                {
                  icon: MessageSquare,
                  title: 'Streaming UX',
                  body: 'SSE token stream with explicit source references.',
                },
              ].map((item) => (
                <div key={item.title} className="glass flex gap-3 rounded-xl p-4">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" aria-hidden />
                  <div>
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="mt-1 text-sm text-zinc-500">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass flex min-h-[560px] flex-col overflow-hidden rounded-2xl border border-white/[0.08]">
            {authLoading ? (
              <div className="flex flex-1 items-center justify-center gap-2 text-zinc-400">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                Checking session…
              </div>
            ) : !token ? (
              <div className="flex flex-1 flex-col justify-center p-8">
                <div className="mx-auto w-full max-w-sm">
                  <div className="flex rounded-xl border border-white/[0.08] bg-black/20 p-1">
                    <button
                      type="button"
                      onClick={() => setTab('login')}
                      className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${tab === 'login' ? 'bg-white text-surface-950' : 'text-zinc-400'}`}
                    >
                      Sign in
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('register')}
                      className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${tab === 'register' ? 'bg-white text-surface-950' : 'text-zinc-400'}`}
                    >
                      Create account
                    </button>
                  </div>
                  <form onSubmit={handleAuth} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="email" className="text-xs font-medium text-zinc-500">
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-black/30 px-4 py-3 text-sm text-white outline-none ring-cyan-500/40 focus:ring-2"
                      />
                    </div>
                    <div>
                      <label htmlFor="password" className="text-xs font-medium text-zinc-500">
                        Password
                      </label>
                      <input
                        id="password"
                        type="password"
                        autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-black/30 px-4 py-3 text-sm text-white outline-none ring-cyan-500/40 focus:ring-2"
                      />
                    </div>
                    {authError && (
                      <p className="text-sm text-red-400" role="alert">
                        {authError}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-semibold text-surface-950"
                    >
                      <Lock className="h-4 w-4" aria-hidden />
                      {tab === 'login' ? 'Sign in' : 'Register'}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{user?.email}</p>
                    <p className="text-xs text-zinc-500">Isolated Qdrant namespace (user_id)</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <label className="relative cursor-pointer rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.08]">
                      <input
                        type="file"
                        accept="application/pdf"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => void handleUpload(e.target.files)}
                      />
                      {uploading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Indexing…
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <FileUp className="h-3.5 w-3.5" />
                          PDF
                        </span>
                      )}
                    </label>
                    <button
                      type="button"
                      onClick={logout}
                      className="rounded-lg px-3 py-2 text-xs text-zinc-400 hover:text-white"
                    >
                      Log out
                    </button>
                  </div>
                </div>
                {uploadMsg && (
                  <div className="border-b border-white/[0.06] px-4 py-2 text-xs text-zinc-400">
                    {uploadMsg}
                  </div>
                )}

                <div className="flex-1 space-y-4 overflow-y-auto p-4">
                  {messages.length === 0 && (
                    <div className="rounded-xl border border-dashed border-white/[0.1] bg-black/20 p-6 text-center text-sm text-zinc-500">
                      Upload a PDF, then ask questions about its contents. Responses stream in with
                      optional Redis cache hits labeled on the assistant bubble.
                    </div>
                  )}
                  {messages.map((m, i) => (
                    <div
                      key={`${i}-${m.role}`}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-gradient-to-br from-cyan-600/90 to-violet-600/90 text-white'
                            : 'border border-white/[0.08] bg-black/35 text-zinc-200'
                        }`}
                      >
                        {m.role === 'assistant' && m.cached && (
                          <span className="mb-2 inline-block rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                            Cached (Redis)
                          </span>
                        )}
                        <div className="whitespace-pre-wrap">{m.content}</div>
                        {m.sources && m.sources.length > 0 && (
                          <div className="mt-3 border-t border-white/[0.08] pt-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                              Sources
                            </p>
                            <ul className="mt-2 space-y-2">
                              {m.sources.map((s, j) => (
                                <li
                                  key={`${s.file_name}-${s.page}-${j}`}
                                  className="rounded-lg bg-white/[0.04] p-2 text-xs text-zinc-400"
                                >
                                  <span className="font-medium text-cyan-400/90">
                                    {s.file_name}
                                  </span>
                                  <span className="text-zinc-500"> · p.{s.page}</span>
                                  <p className="mt-1 line-clamp-3 text-zinc-500">{s.snippet}</p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={bottomRef} />
                </div>

                <div className="border-t border-white/[0.06] p-4">
                  <div className="flex gap-2">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          void runQuery()
                        }
                      }}
                      placeholder="Ask about your documents…"
                      disabled={streaming}
                      className="flex-1 rounded-xl border border-white/[0.1] bg-black/30 px-4 py-3 text-sm text-white outline-none ring-cyan-500/30 focus:ring-2"
                    />
                    <button
                      type="button"
                      disabled={streaming || !input.trim()}
                      onClick={() => void runQuery()}
                      className="flex shrink-0 items-center justify-center rounded-xl bg-white px-4 py-3 text-surface-950 disabled:opacity-40"
                      aria-label="Send"
                    >
                      {streaming ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Send className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
