import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Cpu, Menu, X } from 'lucide-react'
import { useState } from 'react'

const links = [
  { href: '/#about', label: 'About' },
  { href: '/#domains', label: 'Domains' },
  { href: '/#skills', label: 'Skills' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#architecture', label: 'Architecture' },
  { href: '/#delivery', label: 'Delivery' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-white/[0.06] bg-surface-950/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link to="/" className="flex items-center gap-2 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10">
            <Cpu className="h-5 w-5 text-cyan-400" aria-hidden />
          </span>
          <span className="font-semibold tracking-tight">Rakesh Negi</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/demo"
            className="ml-2 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-2 text-sm font-medium text-surface-950 shadow-lg shadow-cyan-500/20 transition hover:opacity-95"
          >
            AI Demo
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-lg p-2 text-zinc-400 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.06] bg-surface-950/95 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-zinc-300"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/demo"
              className="mt-2 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-3 text-center font-medium text-surface-950"
              onClick={() => setOpen(false)}
            >
              AI Demo
            </Link>
          </div>
        </div>
      )}
    </motion.header>
  )
}
