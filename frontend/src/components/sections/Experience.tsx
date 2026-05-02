import { motion } from 'framer-motion'
import { Building2 } from 'lucide-react'

const roles = [
  {
    company: 'Trigma Solutions',
    period: '2016 – Present',
    highlights: [
      'Designed workflow automation platforms enabling multi-step orchestration across APIs and SaaS systems.',
      'Built scalable Node.js backend systems handling high-volume traffic.',
      'Implemented event-driven architecture using webhooks and asynchronous processing.',
      'Optimized APIs — reducing latency and improving throughput under production constraints.',
      'Built AI-driven automation using LLMs for intent detection, routing, and decision-making.',
      'Developed RAG pipelines using vector databases (Qdrant primary; Pinecone in prior engagements).',
      'Delivered voice AI systems with Whisper (STT) and ElevenLabs (TTS).',
      'Integrated OpenAI, Gemini, and LLaMA-class models with governance-aware prompting.',
      'Designed multi-agent orchestration flows with LangChain and LangGraph.',
      'Implemented logging, monitoring, and reliability improvements across critical paths.',
      'Stakeholder management: aligned roadmaps and priorities with product and business partners; translated goals into technical milestones and transparent trade-off discussions.',
      'Team management: mentored engineers, clarified ownership across initiatives, and coordinated delivery with predictable communication rhythms and constructive code-review culture.',
    ],
  },
  {
    company: 'Stellen Infotech',
    period: '2015 – 2016',
    highlights: [
      'Backend development using PHP and MySQL.',
      'API integrations and performance-focused optimization.',
    ],
  },
  {
    company: 'eClerx',
    period: '2012 – 2015',
    highlights: [
      'Functional and regression testing for enterprise workflows.',
      'QA process improvements with emphasis on quality and reliability.',
    ],
  },
]

export function Experience() {
  return (
    <section id="experience" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
            Experience
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            Leadership across automation, AI, and scalable backends
          </h2>
        </motion.div>

        <div className="relative mt-14 space-y-10 border-l border-white/[0.08] pl-8 md:pl-10">
          <div className="absolute left-0 top-2 h-full w-px bg-gradient-to-b from-cyan-500/50 via-violet-500/30 to-transparent" />
          {roles.map((r, idx) => (
            <motion.article
              key={r.company}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="relative"
            >
              <span className="absolute -left-[39px] top-2 flex h-5 w-5 items-center justify-center rounded-full border border-cyan-500/40 bg-surface-900 md:-left-[43px]">
                <Building2 className="h-3 w-3 text-cyan-400" aria-hidden />
              </span>
              <div className="glass rounded-2xl p-6 md:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-semibold text-white">{r.company}</h3>
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-400">
                    {r.period}
                  </span>
                </div>
                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-400">
                  {r.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan-500/80" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
