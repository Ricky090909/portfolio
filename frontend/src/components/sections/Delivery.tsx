import { motion } from 'framer-motion'
import { ClipboardList, Compass, LineChart, Rocket } from 'lucide-react'

const steps = [
  {
    icon: ClipboardList,
    title: 'Requirement analysis',
    body: 'Map outcomes to measurable SLOs — latency, freshness, cost ceilings, and compliance boundaries before touching code.',
  },
  {
    icon: Compass,
    title: 'Architecture design',
    body: 'Choose bounded contexts, data flows, and failure modes; document contracts for APIs, events, and retrieval pipelines.',
  },
  {
    icon: Rocket,
    title: 'Agile execution',
    body: 'Thin vertical slices to production, tight feedback loops with stakeholders, and incremental risk reduction.',
  },
  {
    icon: LineChart,
    title: 'Monitoring & optimization',
    body: 'Dashboards, tracing, and structured logs — then iterate on hot paths, cache effectiveness, and model routing.',
  },
]

export function Delivery() {
  return (
    <section id="delivery" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Project management
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            How I deliver scalable systems
          </h2>
          <p className="mt-4 text-zinc-400">
            Shipping is a loop — clarity upfront, disciplined execution, and continuous tuning once
            real traffic arrives.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="glass flex gap-4 rounded-2xl p-6"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-violet-500/25">
                <s.icon className="h-5 w-5 text-cyan-300" aria-hidden />
              </div>
              <div>
                <h3 className="font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{s.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
