import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, ShieldCheck, Code2 } from 'lucide-react';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function VerificationIllustration({ mode }: { mode: 'login' | 'register' }) {
  return (
    <div className="relative w-full max-w-[440px] aspect-square mx-auto flex items-center justify-center select-none">
      {/* Soft radial glow */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-10 rounded-full bg-gradient-to-tr from-emerald-300/35 via-teal-200/25 to-transparent blur-3xl"
      />

      {/* Custom minimal geometric SVG rings & orbital nodes */}
      <svg className="w-full h-full absolute inset-0" viewBox="0 0 400 400" fill="none" aria-hidden="true">
        {/* Concentric hairline rings */}
        <circle cx="200" cy="200" r="155" stroke="rgba(23,23,23,0.06)" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="112" stroke="rgba(23,23,23,0.08)" strokeWidth="1" />
        <circle cx="200" cy="200" r="68" stroke="rgba(16,185,129,0.22)" strokeWidth="1.2" />

        {/* Subtle crosshair lines */}
        <line x1="200" y1="30" x2="200" y2="370" stroke="rgba(23,23,23,0.04)" strokeWidth="1" />
        <line x1="30" y1="200" x2="370" y2="200" stroke="rgba(23,23,23,0.04)" strokeWidth="1" />

        {/* Orbiting emerald dot on outer ring */}
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '200px 200px' }}
        >
          <circle cx="200" cy="45" r="5" fill="#10B981" />
          <circle cx="200" cy="45" r="11" fill="rgba(16,185,129,0.18)" />
        </motion.g>

        {/* Counter-orbiting charcoal dot on middle ring */}
        <motion.g
          animate={{ rotate: -360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '200px 200px' }}
        >
          <circle cx="312" cy="200" r="4" fill="#171717" />
          <circle cx="88" cy="200" r="3" fill="#9CA3AF" />
        </motion.g>
      </svg>

      {/* Central Verified Emblem */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 w-24 h-24 rounded-3xl bg-[#171717] text-white flex flex-col items-center justify-center shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] ring-1 ring-white/10"
      >
        <ShieldCheck className="w-9 h-9 text-emerald-400" strokeWidth={1.75} />
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-neutral-400 mt-1">
          Verified
        </span>
      </motion.div>

      {/* Floating Chip 1: Top-Left */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
        className="absolute top-[18%] left-[6%] bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-[0_12px_32px_-12px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] flex items-center gap-2"
      >
        <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 className="w-3.5 h-3.5" />
        </span>
        <div className="leading-tight">
          <div className="text-[11px] font-bold text-[#171717]">Tests Passed</div>
          <div className="text-[9.5px] font-mono text-[#737373]">4 / 4 · Live Sandbox</div>
        </div>
      </motion.div>

      {/* Floating Chip 2: Top-Right */}
      <motion.div
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="absolute top-[24%] right-[4%] bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-[0_12px_32px_-12px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] flex items-center gap-2"
      >
        <span className="w-6 h-6 rounded-lg bg-[#F4F4F5] text-[#171717] flex items-center justify-center">
          <Code2 className="w-3.5 h-3.5" />
        </span>
        <div className="leading-tight">
          <div className="text-[11px] font-bold text-[#171717]">
            {mode === 'login' ? 'Python · 92' : 'Dynamic Track'}
          </div>
          <div className="text-[9.5px] font-mono text-[#737373]">
            {mode === 'login' ? 'Platinum Level' : 'Resume Matched'}
          </div>
        </div>
      </motion.div>

      {/* Floating Chip 3: Bottom-Center */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 1.3 }}
        className="absolute bottom-[16%] left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-[0_12px_32px_-12px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] flex items-center gap-2 whitespace-nowrap"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[11px] font-mono font-semibold text-[#171717]">
          HMAC-SHA256 Signed Credential
        </span>
      </motion.div>
    </div>
  );
}

export function AuthShell({ mode, title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left: Pure Clean Form Side */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 sm:px-12 py-7 min-h-screen">
        {/* Top Brand + Back */}
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <span className="w-8 h-8 rounded-lg bg-[#171717] text-white flex items-center justify-center text-sm font-black group-hover:scale-105 transition-transform">
              S
            </span>
            <span className="text-[15px] font-bold tracking-tight text-[#171717]">SkillProof</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#737373] hover:text-[#171717] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        {/* Centered Form */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[390px] mx-auto my-8"
        >
          <div className="mb-6">
            <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#171717] leading-tight">
              {title}
            </h1>
            <p className="text-sm text-[#737373] mt-1.5">{subtitle}</p>
          </div>

          {/* Animated Mode Switcher */}
          <div className="relative grid grid-cols-2 bg-[#F4F4F5] p-1 rounded-xl mb-5">
            {[
              { id: 'login', label: 'Sign in', to: '/login' },
              { id: 'register', label: 'Create account', to: '/register' },
            ].map((tab) => {
              const active = mode === tab.id;
              return (
                <Link
                  key={tab.id}
                  to={tab.to}
                  className={`relative py-1.5 text-center text-xs font-semibold rounded-lg transition-colors z-10 ${
                    active ? 'text-[#171717]' : 'text-[#737373] hover:text-[#171717]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      className="absolute inset-0 rounded-lg bg-white shadow-xs -z-10"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  {tab.label}
                </Link>
              );
            })}
          </div>

          {children}

          {footer && <div className="mt-5 text-center">{footer}</div>}
        </motion.div>

        {/* Minimal Footer */}
        <div className="flex items-center justify-between text-[11px] font-mono text-[#A3A3A3]">
          <span>&copy; {new Date().getFullYear()} SkillProof</span>
          <div className="flex items-center gap-3.5">
            <Link to="/privacy" className="hover:text-[#171717] transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-[#171717] transition-colors">Terms</Link>
            <Link to="/contact" className="hover:text-[#171717] transition-colors">Contact</Link>
          </div>
        </div>
      </div>

      {/* Right: Airy Minimal Animated Graphic Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 bg-[#F7F8F7] border-l border-[#ECECEC] flex-col items-center justify-center p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-45 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.06) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative z-10 w-full flex flex-col items-center text-center">
          <VerificationIllustration mode={mode} />

          <div className="max-w-sm mt-4 space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-[#171717]">
              {mode === 'login' ? 'Real skills. Verified live.' : 'Build proof that speaks for itself.'}
            </h2>
            <p className="text-sm text-[#737373] leading-relaxed">
              {mode === 'login'
                ? 'Run solutions in a live sandbox and earn credentials recruiters can validate in one click.'
                : 'Upload your resume, pass dynamic assessments, and share your verified profile anywhere.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
