import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ mode, title, subtitle, children, footer }: AuthShellProps) {
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(30);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${smoothX}% ${smoothY}%, rgba(16, 185, 129, 0.11), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen w-full relative overflow-hidden bg-[#FAFAFA] flex flex-col justify-between px-5 py-6"
    >
      {/* Delicate Dot Grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.06) 1px, transparent 0)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Interactive Cursor-Following Spotlight */}
      <motion.div
        style={{ background: spotlight }}
        className="pointer-events-none fixed inset-0"
      />

      {/* Subtle Breathing Aura */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.65, 0.45] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed -top-32 left-1/2 -translate-x-1/2 w-[560px] h-[340px] rounded-full bg-gradient-to-b from-emerald-200/40 via-teal-100/20 to-transparent blur-3xl"
      />

      {/* Minimal Top Bar */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md ring-1 ring-black/[0.06] text-xs font-medium text-[#525252] hover:text-[#171717] hover:bg-white transition-all shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Home
        </Link>

        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md ring-1 ring-black/[0.06] text-[11px] font-mono text-[#525252]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Verified Skill Platform
        </div>
      </div>

      {/* Centered Card Area */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[420px] mx-auto my-6"
      >
        {/* Brand + Title */}
        <div className="flex flex-col items-center text-center mb-6">
          <Link
            to="/"
            className="w-12 h-12 rounded-2xl bg-[#171717] text-white flex items-center justify-center text-lg font-black shadow-[0_12px_28px_-8px_rgba(0,0,0,0.4)] hover:scale-105 active:scale-95 transition-transform mb-4"
          >
            S
          </Link>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#171717] leading-tight">
            {title}
          </h1>
          <p className="text-sm text-[#737373] mt-1">{subtitle}</p>
        </div>

        {/* Glass / White Floating Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-[22px] p-6 sm:p-7 shadow-[0_24px_70px_-28px_rgba(0,0,0,0.18)] ring-1 ring-black/[0.06]">
          {/* Animated Sign in / Register Mode Switcher */}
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
        </div>

        {footer && <div className="mt-5 text-center">{footer}</div>}
      </motion.div>

      {/* Bottom Legal Links */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-center gap-4 text-[11px] font-mono text-[#A3A3A3]">
        <span>&copy; {new Date().getFullYear()} SkillProof</span>
        <span>·</span>
        <Link to="/privacy" className="hover:text-[#171717] transition-colors">Privacy</Link>
        <span>·</span>
        <Link to="/terms" className="hover:text-[#171717] transition-colors">Terms</Link>
        <span>·</span>
        <Link to="/contact" className="hover:text-[#171717] transition-colors">Contact</Link>
      </div>
    </div>
  );
}
