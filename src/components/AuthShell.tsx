import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ mode, title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left: Pure Clean Form Side (instant render, zero distracting motion) */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 sm:px-12 py-7 min-h-screen">
        {/* Top Brand + Back */}
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#171717] text-white flex items-center justify-center text-sm font-black">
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
        <div className="w-full max-w-[390px] mx-auto my-8">
          <div className="mb-6">
            <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#171717] leading-tight">
              {title}
            </h1>
            <p className="text-sm text-[#737373] mt-1.5">{subtitle}</p>
          </div>

          {/* Crisp Mode Switcher */}
          <div className="grid grid-cols-2 bg-[#F4F4F5] p-1 rounded-xl mb-5">
            <Link
              to="/login"
              className={`py-1.5 text-center text-xs font-semibold rounded-lg transition-colors ${
                mode === 'login'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#737373] hover:text-[#171717]'
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className={`py-1.5 text-center text-xs font-semibold rounded-lg transition-colors ${
                mode === 'register'
                  ? 'bg-white text-[#171717] shadow-xs'
                  : 'text-[#737373] hover:text-[#171717]'
              }`}
            >
              Create account
            </Link>
          </div>

          {children}

          {footer && <div className="mt-5 text-center">{footer}</div>}
        </div>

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

      {/* Right: Calm, Static, Zero-Lag Minimal Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 bg-[#F6F7F6] border-l border-[#EAEAEA] flex-col items-center justify-center p-14">
        <div className="w-full max-w-md space-y-8">
          {/* Static Clean Credential Card */}
          <div className="bg-white rounded-2xl p-7 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] space-y-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified Credential
              </span>
              <span className="font-mono text-[11px] text-[#A3A3A3]">SP-998234</span>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">
                Platinum Level
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-[#171717]">
                Python Engineering
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#F0F0F0]">
              <div>
                <div className="text-lg font-bold text-[#171717]">92</div>
                <div className="font-mono text-[10px] text-[#737373] uppercase">Score</div>
              </div>
              <div>
                <div className="text-lg font-bold text-emerald-700">4 / 4</div>
                <div className="font-mono text-[10px] text-[#737373] uppercase">Tests</div>
              </div>
              <div>
                <div className="text-lg font-bold text-[#171717]">100%</div>
                <div className="font-mono text-[10px] text-[#737373] uppercase">Logic</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#F0F0F0] text-[11px] font-mono text-[#737373]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              HMAC-SHA256 Signed · Sample Preview
            </div>
          </div>

          <div className="space-y-2 px-1">
            <h2 className="text-xl font-semibold tracking-tight text-[#171717]">
              {mode === 'login' ? 'Real skills. Verified live.' : 'Build proof that speaks for itself.'}
            </h2>
            <p className="text-sm text-[#737373] leading-relaxed">
              {mode === 'login'
                ? 'Run solutions in a live sandbox and earn credentials recruiters can verify in one click.'
                : 'Upload your resume, pass dynamic assessments, and share your verified profile anywhere.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
