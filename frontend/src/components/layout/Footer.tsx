import { Mail, Phone } from 'lucide-react'

function LinkedInGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

const LINKEDIN_URL =
  'https://www.linkedin.com/in/rakesh-negi-46809527?utm_source=share_via&utm_content=profile&utm_medium=member_ios'
const EMAIL = 'rakesh.negi0901@gmail.com'
const PHONE_DISPLAY = '+917307376283'
const PHONE_TEL = '+917307376283'

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-surface-900/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <p className="font-semibold text-white">Rakesh Negi</p>
          <p className="mt-1 max-w-md text-sm text-zinc-500">
            Production AI platforms, event-driven automation, and scalable backends — designed for
            reliability and latency at scale.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${EMAIL}`}
            className="glass flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition hover:text-cyan-400"
            aria-label={`Email ${EMAIL}`}
            title={EMAIL}
          >
            <Mail className="h-5 w-5" />
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            className="glass flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition hover:text-cyan-400"
            aria-label="LinkedIn profile"
          >
            <LinkedInGlyph className="h-5 w-5" />
          </a>
          <a
            href={`tel:${PHONE_TEL}`}
            className="glass flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition hover:text-cyan-400"
            aria-label={`Phone ${PHONE_DISPLAY}`}
            title={PHONE_DISPLAY}
          >
            <Phone className="h-5 w-5" />
          </a>
        </div>
      </div>
      <div className="border-t border-white/[0.04] py-4 text-center text-xs text-zinc-600">
        Stack: React · Vite · Tailwind · Framer Motion · FastAPI · Qdrant · Redis · Gemini
      </div>
    </footer>
  )
}
