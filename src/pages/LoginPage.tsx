import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck, Terminal, Award } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { OAuthButtons } from '../components/OAuthButtons';
import toast from 'react-hot-toast';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewTab, setPreviewTab] = useState<'sandbox' | 'badge'>('sandbox');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = 'Please enter your email or username';
    if (!password) newErrors.password = 'Please enter your password';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await api.post('/auth/login/', { email: email.trim(), password });
      localStorage.setItem('access_token', response.data.access);
      const userRes = await api.get('/auth/me/', {
        headers: { Authorization: `Bearer ${response.data.access}` },
      });
      login(userRes.data, response.data.access, response.data.refresh);
      toast.success('Signed in successfully');
      navigate(userRes.data.role === 'recruiter' ? '/recruiter' : '/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col lg:flex-row">
      {/* Left: Clean Compact Form */}
      <div className="flex-1 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-8 max-w-xl mx-auto w-full">
        <Link to="/" className="inline-flex items-center gap-2.5 w-fit group">
          <div className="w-8 h-8 rounded-lg bg-[#171717] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="text-[#171717] font-bold text-base tracking-tight">SkillProof</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="my-8"
        >
          <div className="mb-7">
            <h1 className="text-3xl font-bold text-[#171717] tracking-tight">Welcome back</h1>
            <p className="text-[#525252] text-sm mt-1.5">
              Sign in to continue to your verified portfolio.
            </p>
          </div>

          <div className="mb-5">
            <OAuthButtons />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-[#525252] mb-1.5">
                Email or username
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                placeholder="you@example.com"
                className={`w-full bg-white border ${
                  errors.email ? 'border-rose-400' : 'border-[#E5E7EB] focus:border-[#171717]'
                } text-[#171717] text-sm rounded-xl px-4 py-2.5 focus:outline-none placeholder:text-[#A3A3A3] transition-colors`}
              />
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-600 text-xs mt-1"
                  >
                    {errors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-[#525252] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  placeholder="Enter your password"
                  className={`w-full bg-white border ${
                    errors.password ? 'border-rose-400' : 'border-[#E5E7EB] focus:border-[#171717]'
                  } text-[#171717] text-sm rounded-xl px-4 py-2.5 pr-11 focus:outline-none placeholder:text-[#A3A3A3] transition-colors`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717] transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-600 text-xs mt-1"
                  >
                    {errors.password}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group w-full inline-flex items-center justify-center gap-2 bg-[#171717] hover:bg-[#262626] text-white font-semibold py-2.5 px-4 rounded-xl transition-all disabled:opacity-50 text-sm mt-1 cursor-pointer"
            >
              {loading ? (
                <span>Signing in…</span>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#525252]">
            New to SkillProof?{' '}
            <Link to="/register" className="text-[#171717] font-semibold hover:underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </motion.div>

        <div className="flex items-center justify-between text-[11px] font-mono text-[#A3A3A3]">
          <span>&copy; {new Date().getFullYear()} SkillProof</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-[#171717] transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-[#171717] transition-colors">Terms</Link>
          </div>
        </div>
      </div>

      {/* Right: Interactive Dark Showcase Panel (100% honest product preview) */}
      <div className="hidden lg:flex flex-1 bg-[#0B0B0D] text-white relative overflow-hidden items-center justify-center p-12 xl:p-16">
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 left-12 w-80 h-80 bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400">
              Interactive Preview
            </p>
            <h2 className="text-2xl font-semibold tracking-tight leading-snug">
              Every credential is backed by real code execution.
            </h2>
          </div>

          {/* Interactive Switcher */}
          <div className="inline-flex p-1 rounded-full bg-white/[0.06] ring-1 ring-white/10">
            {[
              { id: 'sandbox' as const, label: 'Sandbox Test', icon: Terminal },
              { id: 'badge' as const, label: 'Signed Badge', icon: Award },
            ].map(({ id, label, icon: Icon }) => {
              const active = previewTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreviewTab(id)}
                  className={`relative inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer ${
                    active ? 'text-[#0B0B0D]' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="login-preview-pill"
                      className="absolute inset-0 rounded-full bg-white"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {previewTab === 'sandbox' ? (
              <motion.div
                key="sandbox"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-[#141417] ring-1 ring-white/10 overflow-hidden shadow-2xl"
              >
                <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>solution.py</span>
                  <span className="text-emerald-400">4 / 4 passed</span>
                </div>
                <pre className="p-4 text-[12px] font-mono leading-relaxed text-neutral-300 overflow-x-auto">
                  <code>{`def longest_consecutive(nums):
    num_set = set(nums)
    best = 0
    for n in num_set:
        if n - 1 not in num_set:
            curr = n
            while curr in num_set:
                curr += 1
            best = max(best, curr - n)
    return best`}</code>
                </pre>
                <div className="px-4 py-3 border-t border-white/10 bg-white/[0.02] flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Deterministic pass rate: 100%
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="badge"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-[#141417] ring-1 ring-white/10 p-6 shadow-2xl space-y-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    HMAC-SHA256 Verified
                  </span>
                  <span className="font-mono text-[10px] text-neutral-500">PDF Ready</span>
                </div>
                <div>
                  <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider">Platinum Level</div>
                  <div className="text-2xl font-semibold mt-0.5">Python Engineering</div>
                </div>
                <div className="flex items-baseline justify-between pt-4 border-t border-white/10">
                  <span className="text-xs font-mono text-neutral-400">Verified Score</span>
                  <span className="text-3xl font-semibold text-emerald-400">92<span className="text-sm text-neutral-500">/100</span></span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-xs text-neutral-500 font-mono">
            Click tabs above to preview how SkillProof verifies candidates.
          </p>
        </div>
      </div>
    </div>
  );
}
