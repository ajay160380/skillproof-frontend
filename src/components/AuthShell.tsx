import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from './Logo';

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
        <Link to="/" className="outline-none">
          <Logo theme="dark" size="md" />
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

        {/* Right: Peach Arch + Transparent 3D Clay Developer Illustration */}
        <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative h-full min-h-[540px] items-center justify-center pt-4 pb-6">
          {/* Soft Peach Arch Backdrop */}
          <div className="relative w-[360px] xl:w-[400px] h-[470px] xl:h-[510px] rounded-t-full rounded-b-[36px] bg-gradient-to-b from-[#FCE7D4] to-[#F9DAC0] flex items-end justify-center overflow-visible">
            {/* Subtle soft studio contact shadow */}
            <div className="w-[70%] h-8 rounded-full bg-[#C89B78]/25 blur-xl absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none" />
            {/* Transparent PNG cutout — zero rectangular box edge */}
            <img
              src="/auth-developer.png"
              alt="Developer typing on laptop"
              className="relative z-10 w-[430px] xl:w-[470px] max-w-none object-contain translate-y-2 -translate-x-4 select-none pointer-events-none drop-shadow-[0_20px_34px_rgba(44,34,29,0.12)]"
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
