import { motion } from 'framer-motion'
import {
  Activity,
  HeartPulse,
  Landmark,
  ShoppingBag,
  Boxes,
  Trophy,
} from 'lucide-react'

const domains = [
  {
    icon: HeartPulse,
    title: 'Healthcare',
    body: 'Systems that respect PHI boundaries, audit trails, and operational uptime — integrations with clinical and operational workflows while keeping consent, access control, and change management explicit.',
  },
  {
    icon: ShoppingBag,
    title: 'E‑commerce',
    body: 'Order pipelines, inventory sync, payments, and fulfillment orchestration — APIs and events tuned for peak traffic, idempotent webhooks, and clear rollback paths when third parties drift.',
  },
  {
    icon: Boxes,
    title: 'Multi‑tenant SaaS',
    body: 'Tenant isolation in data and retrieval layers, feature flags per plan, usage metering hooks, and safe upgrades — design patterns that scale onboarding without multiplying incidents.',
  },
  {
    icon: Landmark,
    title: 'Fintech',
    body: 'Payment rails (Stripe, Adyen-class flows), reconciliation-minded APIs, strong auth (OAuth), and observability on money-moving paths — correctness and traceability over clever shortcuts.',
  },
  {
    icon: Trophy,
    title: 'Sports',
    body: 'High-read fan and engagement surfaces, real-time or near-real-time stats ingestion, and partner feeds — caching, rate limits, and resilient integrations when events spike demand.',
  },
]

export function DomainExpertise() {
  return (
    <section id="domains" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Domain expertise
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            Built for regulated, high-traffic, and multi-tenant realities
          </h2>
          <p className="mt-4 text-zinc-400">
            The same engineering discipline applies everywhere — clear contracts, observable systems,
            and domain-aware defaults — tuned to each industry&apos;s constraints.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {domains.map((d, i) => (
            <motion.div
              key={d.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass flex flex-col rounded-2xl p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20">
                <d.icon className="h-5 w-5 text-cyan-300" aria-hidden />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">{d.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{d.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-sm text-zinc-500"
        >
          <Activity className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden />
          <span>
            Across these domains the focus stays consistent: bounded contexts, explicit failure
            handling, and telemetry so teams can answer &quot;what broke and who is impacted?&quot;
            in minutes, not days.
          </span>
        </motion.p>
      </div>
    </section>
  )
}
