import { motion } from 'framer-motion'

const groups = [
  {
    title: 'Backend Systems',
    items: [
      'Node.js',
      'Python',
      'PHP',
      'REST APIs',
      'Event-driven architecture',
      'Monolith & microservices',
    ],
    accent: 'from-cyan-500/20 to-transparent',
  },
  {
    title: 'AI & LLM Systems',
    items: [
      'LangChain',
      'LangGraph',
      'OpenAI',
      'Gemini',
      'LLaMA',
      'RAG pipelines',
      'Multi-agent orchestration',
    ],
    accent: 'from-violet-500/20 to-transparent',
  },
  {
    title: 'Voice AI',
    items: ['Whisper (STT)', 'ElevenLabs (TTS)'],
    accent: 'from-fuchsia-500/20 to-transparent',
  },
  {
    title: 'Workflow Automation',
    items: ['n8n', 'Webhook orchestration', 'Multi-step automation pipelines'],
    accent: 'from-cyan-500/15 to-violet-500/15',
  },
  {
    title: 'Databases',
    items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Qdrant', 'Pinecone'],
    accent: 'from-white/10 to-transparent',
  },
  {
    title: 'DevOps & Cloud',
    items: [
      'Docker',
      'AWS',
      'Google Cloud',
      'Grafana',
      'Prometheus',
      'Loki',
      'Alerting & SLO dashboards',
    ],
    accent: 'from-emerald-500/15 to-transparent',
  },
  {
    title: 'Integrations',
    items: ['Stripe', 'Adyen', 'OAuth', 'SaaS integrations', 'OpenClaw (REST, webhooks, MCP)'],
    accent: 'from-amber-500/15 to-transparent',
  },
]

export function Skills() {
  return (
    <section id="skills" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Technical depth
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            Skills grouped the way systems are built
          </h2>
          <p className="mt-4 text-zinc-400">
            From ingestion to inference — backend, vectors, voice, payments, and cloud operations.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {groups.map((g, i) => (
            <motion.div
              key={g.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="glass relative overflow-hidden rounded-2xl p-6"
            >
              <div
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${g.accent}`}
              />
              <h3 className="relative text-base font-semibold text-white">{g.title}</h3>
              <ul className="relative mt-4 flex flex-wrap gap-2">
                {g.items.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-300"
                  >
                    {tag}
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
