import { motion } from 'framer-motion'
import { Bot, Coffee, Landmark } from 'lucide-react'

const projects = [
  {
    title: 'AI Event Discovery & Automation Platform',
    icon: Bot,
    tags: ['LangChain', 'RAG', 'Qdrant', 'Workflow automation'],
    bullets: [
      'LLM-driven entity extraction with grounded retrieval.',
      'RAG-based semantic search over curated corpora.',
      'Automation pipelines connecting insights to downstream actions.',
      'Reduced latency and improved answer accuracy via caching and reranking.',
    ],
  },
  {
    title: 'Robotic AI Coffee Kiosk',
    icon: Coffee,
    tags: ['Whisper', 'ElevenLabs', 'Stripe', 'Adyen'],
    bullets: [
      'End-to-end voice AI: speech → intent → order → payment.',
      'Integrated Stripe and Adyen with webhook-driven reconciliation.',
      'Real-time flows with inventory signals and operational monitoring.',
    ],
  },
  {
    title: 'Government Digital Platform',
    icon: Landmark,
    tags: ['FastAPI', 'PostgreSQL', 'High availability'],
    bullets: [
      'Scalable backend architecture for citizen-facing services.',
      'High availability patterns and compliance-aware system design.',
    ],
  },
]

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">Projects</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            High-impact systems — not tutorial demos
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {projects.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass flex flex-col rounded-2xl p-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20">
                <p.icon className="h-6 w-6 text-cyan-300" aria-hidden />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{p.title}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[11px] font-medium text-zinc-400"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-zinc-400">
                {p.bullets.map((b) => (
                  <li key={b} className="flex gap-2">
                    <span className="text-violet-400">▹</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
