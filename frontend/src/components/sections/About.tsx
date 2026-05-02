import { motion } from 'framer-motion'
import { Shield, Users, Zap, Workflow } from 'lucide-react'

export function About() {
  return (
    <section id="about" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">About</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            I design, build, and manage scalable AI-powered systems with real-world production
            experience.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-8 md:p-10"
          >
            <p className="text-lg leading-relaxed text-zinc-300">
              With <strong className="text-white">12+ years</strong> across backend systems and
              automation, I specialize in <strong className="text-white">Node.js</strong> and{' '}
              <strong className="text-white">Python</strong> architectures that stay maintainable
              under load. My work spans{' '}
              <strong className="text-white">event-driven platforms</strong>,{' '}
              <strong className="text-white">workflow automation pipelines</strong>, and{' '}
              <strong className="text-white">API orchestration</strong> across heterogeneous SaaS
              estates.
            </p>
            <p className="mt-6 text-lg leading-relaxed text-zinc-300">
              On the AI side, I have shipped{' '}
              <strong className="text-white">LLM-powered automation</strong>, production{' '}
              <strong className="text-white">RAG</strong> with vector retrieval, and{' '}
              <strong className="text-white">multi-agent orchestration</strong> using LangChain and
              LangGraph — integrating OpenAI, Gemini, and LLaMA-class models where each fits best.
              Voice pipelines combine <strong className="text-white">Whisper (STT)</strong> with{' '}
              <strong className="text-white">ElevenLabs (TTS)</strong> for low-latency customer
              experiences.
            </p>
            <p className="mt-6 text-lg leading-relaxed text-zinc-400">
              Reliability is non-negotiable: I drive{' '}
              <strong className="text-zinc-200">performance optimization</strong>,{' '}
              <strong className="text-zinc-200">latency reduction</strong>, and{' '}
              <strong className="text-zinc-200">operational hardening</strong> through structured
              logging, Grafana-backed monitoring, and iterative benchmarking.
            </p>
          </motion.div>

          <div className="flex flex-col gap-4">
            {[
              {
                icon: Workflow,
                title: 'Automation & orchestration',
                body: 'Multi-step workflows across APIs, webhooks, and internal services with clear failure semantics.',
              },
              {
                icon: Zap,
                title: 'Latency-aware backends',
                body: 'Caching layers, batching, and retrieval strategies tuned for throughput without sacrificing correctness.',
              },
              {
                icon: Shield,
                title: 'Production discipline',
                body: 'Tenant isolation, secure OAuth integrations, and payment-grade reliability patterns.',
              },
              {
                icon: Users,
                title: 'Stakeholders & teams',
                body: 'Structured alignment with business and product partners, mentoring engineers, and delivery coordination so priorities stay visible and ownership stays clear.',
              },
            ].map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass flex gap-4 rounded-2xl p-5"
              >
                <card.icon className="mt-0.5 h-6 w-6 shrink-0 text-cyan-400" aria-hidden />
                <div>
                  <p className="font-semibold text-white">{card.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">{card.body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
