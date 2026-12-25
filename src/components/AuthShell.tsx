import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-[#FBF7F2] text-[#2C221D] relative overflow-hidden flex flex-col">
      {/* Subtle Top Bar */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#2C221D] text-[#FBF7F2] flex items-center justify-center text-sm font-black">
            S
          </span>
          <span className="text-[16px] font-bold tracking-tight text-[#2C221D]">SkillProof</span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5F55] hover:text-[#2C221D] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Home
        </Link>
      </header>

      {/* Main Split Content */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Warm Pill-Input Form */}
        <div className="lg:col-span-6 xl:col-span-5 py-8 lg:py-10 flex flex-col justify-center">
          <div className="w-full max-w-[380px] mx-auto lg:mx-0">
            <div className="text-center lg:text-left mb-7">
              <h1 className="text-[34px] sm:text-[38px] font-extrabold tracking-[-0.03em] text-[#2C221D] leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-[#7A6A5F] mt-1.5">{subtitle}</p>
              )}
            </div>

            {children}

            {footer && <div className="mt-5 text-center">{footer}</div>}
          </div>
        </div>

        {/* Right: Peach Arch + 3D Clay Developer Illustration */}
        <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative h-full min-h-[560px] items-end justify-center pt-6">
          {/* Soft Peach Arch Backdrop */}
          <div className="relative w-[380px] xl:w-[420px] h-[520px] xl:h-[560px] rounded-t-full bg-[#FBE2CC] flex items-end justify-center overflow-visible">
            {/* 3D Clay Developer Character seamlessly blended into warm peach arch */}
            <img
              src="/auth-developer.jpg"
              alt="Developer typing on laptop"
              className="w-[460px] xl:w-[500px] max-w-none object-contain mix-blend-multiply -translate-y-4 -translate-x-5 select-none pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Minimal Bottom Footer */}
      <footer className="relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 pb-5 flex items-center justify-between text-[11px] font-mono text-[#9A8A7E]">
        <span>&copy; {new Date().getFullYear()} SkillProof</span>
        <div className="flex items-center gap-4">
          <Link to="/privacy" className="hover:text-[#2C221D] transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-[#2C221D] transition-colors">Terms</Link>
          <Link to="/contact" className="hover:text-[#2C221D] transition-colors">Contact</Link>
        </div>
      </footer>
    </div>
  );
}
