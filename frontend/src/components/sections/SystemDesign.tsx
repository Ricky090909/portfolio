import { motion } from 'framer-motion'
import {
  Boxes,
  GitBranch,
  Gauge,
  Radio,
  LayoutGrid,
  Network,
  LineChart,
  Plug,
} from 'lucide-react'

export function SystemDesign() {
  return (
    <section id="architecture" className="scroll-mt-24 px-4 py-20 md:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
            System design
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">
            SaaS-grade architecture for this portfolio demo
          </h2>
          <p className="mt-4 text-zinc-400">
            The live AI demo mirrors how production RAG services are structured: strict tenant
            boundaries, vector retrieval with metadata filters, caching for repeat traffic, and
            streaming UX for perceived latency wins.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 overflow-x-auto rounded-2xl border border-white/[0.08] bg-surface-900/80 p-6 md:p-8"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Reference pipeline
          </p>
          <pre className="mt-4 overflow-x-auto font-mono text-sm leading-relaxed text-zinc-300">
            {`React (Vite)  →  FastAPI  →  Redis (cache)
                     ↘     Gemini (embed + chat)
                     ↘     Qdrant (vectors + user_id filter)`}
          </pre>
          <p className="mt-4 text-sm text-zinc-500">
            Deployment footprint: Frontend on Vercel · API on Railway · Qdrant Cloud · Redis via
            Upstash.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-14"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
            Architecture styles
          </p>
          <h3 className="mt-2 text-xl font-semibold text-white md:text-2xl">
            Monolith vs microservices — choosing for the constraint
          </h3>
          <p className="mt-3 max-w-3xl text-sm text-zinc-400">
            Neither label is a virtue on its own. I align structure with team topology, release
            cadence, and blast-radius tolerance — sometimes a well-modular monolith wins; sometimes
            independently deployable services are the only sane path.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[
              {
                icon: LayoutGrid,
                title: 'Monolithic approach',
                body: 'Single deployable with clear internal modules — fastest iteration early on, simpler ops, and transactional consistency by default. Best when domains are still stabilizing or operational headcount is lean; evolve behind interfaces so extraction later does not require a rewrite.',
              },
              {
                icon: Network,
                title: 'Microservices approach',
                body: 'Separate services per bounded context with explicit APIs and async boundaries — independent scaling and ownership at the cost of distributed tracing, contract discipline, and deployment choreography. I emphasize event contracts, idempotency, and observability so the mesh stays debuggable.',
              },
            ].map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-2xl p-6"
              >
                <c.icon className="h-7 w-7 text-cyan-400" aria-hidden />
                <h4 className="mt-4 text-lg font-semibold text-white">{c.title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{c.body}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-14 overflow-hidden rounded-2xl border border-white/[0.08] bg-surface-900/80 p-6 md:p-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/25 to-amber-500/10">
              <LineChart className="h-6 w-6 text-orange-300" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-400/90">
                Monitoring &amp; SRE-style visibility
              </p>
              <h3 className="mt-2 text-xl font-semibold text-white md:text-2xl">
                Grafana in production — dashboards, metrics, and actionable alerts
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Grafana is the lens teams actually use during incidents. I treat it as part of
                system design: metrics that reflect user journeys and dependency health, not only
                CPU graphs. Typical setup pairs <strong className="text-zinc-200">Prometheus</strong>{' '}
                (or cloud-native metrics) for time series,{' '}
                <strong className="text-zinc-200">Loki</strong> for label-aware log exploration, and
                optional <strong className="text-zinc-200">Tempo</strong> or vendor traces for
                end-to-end requests — all wired into Grafana workspaces so on-call engineers have one
                place to correlate spikes, errors, and deployments.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-400">
                <li className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-orange-400/80" />
                  <span>
                    <strong className="text-zinc-300">RED / USE / golden signals</strong> — request
                    rate, errors, duration, saturation — per service and per critical API route.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-orange-400/80" />
                  <span>
                    <strong className="text-zinc-300">Dashboard hierarchy</strong> — executive
                    health rows, service detail boards, and drill-downs for queues, DB pools, and
                    cache hit ratios.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-orange-400/80" />
                  <span>
                    <strong className="text-zinc-300">Alerting with context</strong> — Grafana
                    Alerting or integrated routes (PagerDuty, Slack) with runbook links, annotation
                    markers for deploys, and alert fatigue guardrails.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 glass rounded-2xl p-6 md:p-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:gap-6">
            <Plug className="h-8 w-8 shrink-0 text-violet-400" aria-hidden />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                Agent platforms
              </p>
              <h3 className="mt-2 text-lg font-semibold text-white md:text-xl">
                OpenClaw integration
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                OpenClaw fits into automation stacks where an AI assistant must{' '}
                <strong className="text-zinc-300">call out</strong> to your systems and{' '}
                <strong className="text-zinc-300">be driven</strong> by external events. Integration
                patterns include a local or hosted <strong className="text-zinc-300">REST API</strong>{' '}
                for triggering runs and inspecting logs,{' '}
                <strong className="text-zinc-300">webhooks</strong> for inbound events from CI or
                SaaS tools, and <strong className="text-zinc-300">custom skills</strong> that wrap
                your APIs with auth (Bearer, OAuth, API keys) and retries. Where models need
                structured tool access, <strong className="text-zinc-300">MCP</strong> shapes the
                boundary between the agent layer and executors — same discipline as any other
                integration surface: timeouts, secrets hygiene, and Grafana-visible outcomes.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[
            {
              icon: Radio,
              title: 'Event-driven design',
              body: 'Webhook ingress, async workers, and idempotent handlers so downstream SaaS tools stay consistent even when the network is not.',
            },
            {
              icon: GitBranch,
              title: 'Workflow automation architecture',
              body: 'Composable steps (validate → enrich → act) with retries, dead-letter queues, and observable stages — n8n for POCs, code-first pipelines for scale.',
            },
            {
              icon: Boxes,
              title: 'Multi-agent orchestration',
              body: 'Specialized agents with narrow tools, supervisor routing via LangGraph, and retrieval gated by tenant metadata to prevent cross-talk.',
            },
            {
              icon: Gauge,
              title: 'Performance strategies',
              body: 'Redis-backed memoization for repeat queries, batch embedding where safe, streaming tokens to the client, and aggressive pruning of context windows.',
            },
          ].map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-6"
            >
              <c.icon className="h-7 w-7 text-violet-400" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-white">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{c.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
