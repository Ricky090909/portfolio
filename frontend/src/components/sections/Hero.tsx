import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-24 pt-16 md:px-6 md:pt-24">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-300"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          Senior engineer · 12+ years shipping production systems
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.55 }}
          className="mt-8 max-w-4xl text-4xl font-bold tracking-tight text-white md:text-6xl md:leading-[1.08]"
        >
          Rakesh Negi
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.55 }}
          className="mt-4 max-w-3xl text-lg font-medium text-zinc-300 md:text-xl"
        >
          Lead Workflow Automation Engineer | AI Platforms | Scalable Backend Systems
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.55 }}
          className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg"
        >
          Designing{' '}
          <span className="text-gradient font-semibold">event-driven, AI-powered systems</span> with
          real-time automation and multi-agent intelligence.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.26, duration: 0.55 }}
          className="mt-10 flex flex-wrap gap-4"
        >
          <a
            href="#projects"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-surface-950 shadow-xl transition hover:bg-zinc-100"
          >
            View Projects
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <Link
            to="/demo"
            className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-500/30 hover:bg-white/[0.06]"
          >
            Try AI Demo
            <Sparkles className="h-4 w-4 text-violet-400" aria-hidden />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="mt-16 grid gap-4 sm:grid-cols-3"
        >
          {[
            { k: 'Architecture', v: 'FastAPI · Node · Event-driven' },
            { k: 'AI Stack', v: 'LangChain · LangGraph · RAG · Agents' },
            { k: 'Ops', v: 'Docker · AWS · GCP · Redis · Grafana' },
          ].map((item) => (
            <div key={item.k} className="glass rounded-2xl p-5 text-left">
              <p className="text-xs font-medium uppercase tracking-wider text-cyan-400/90">
                {item.k}
              </p>
              <p className="mt-2 text-sm text-zinc-300">{item.v}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
