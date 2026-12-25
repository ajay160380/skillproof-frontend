import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { OAuthButtons } from '../components/OAuthButtons';
import toast from 'react-hot-toast';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = 'Required';
    if (!password) newErrors.password = 'Required';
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
      toast.success('Welcome back!');
      navigate(userRes.data.role === 'recruiter' ? '/recruiter' : '/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.error || err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 py-10 relative overflow-hidden bg-[#FAFAFA]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(16,185,129,0.08), transparent 45%), radial-gradient(circle at 1px 1px, rgba(0,0,0,0.05) 1px, transparent 0)',
        backgroundSize: '100% 100%, 24px 24px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[400px] relative z-10"
      >
        {/* Centered Brand Mark */}
        <div className="flex flex-col items-center text-center mb-7">
          <Link
            to="/"
            className="w-11 h-11 rounded-2xl bg-[#171717] text-white flex items-center justify-center text-lg font-black shadow-lg shadow-black/15 hover:scale-105 transition-transform mb-4"
          >
            S
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#171717]">
            Sign in to SkillProof
          </h1>
          <p className="text-sm text-[#737373] mt-1">
            Welcome back. Continue to your verified portfolio.
          </p>
        </div>

        {/* Minimal Floating Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 sm:p-7 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06]">
          <div className="mb-4">
            <OAuthButtons />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-[#525252] mb-1.5">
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
                className={`w-full bg-[#FAFAFA] focus:bg-white border ${
                  errors.email
                    ? 'border-rose-400 focus:ring-rose-500/15'
                    : 'border-[#E5E7EB] focus:border-[#171717] focus:ring-black/[0.06]'
                } text-[#171717] text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-4 placeholder:text-[#A3A3A3] transition-all`}
              />
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-600 text-[11px] mt-1"
                  >
                    {errors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#525252] mb-1.5">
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
                  placeholder="••••••••"
                  className={`w-full bg-[#FAFAFA] focus:bg-white border ${
                    errors.password
                      ? 'border-rose-400 focus:ring-rose-500/15'
                      : 'border-[#E5E7EB] focus:border-[#171717] focus:ring-black/[0.06]'
                  } text-[#171717] text-sm rounded-xl px-3.5 py-2.5 pr-10 focus:outline-none focus:ring-4 placeholder:text-[#A3A3A3] transition-all`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#171717] transition-colors cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-600 text-[11px] mt-1"
                  >
                    {errors.password}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group w-full inline-flex items-center justify-center gap-2 bg-[#171717] hover:bg-[#262626] text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-50 text-sm cursor-pointer mt-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mt-6 text-center space-y-3">
          <p className="text-sm text-[#737373]">
            Don’t have an account?{' '}
            <Link to="/register" className="text-[#171717] font-semibold hover:underline underline-offset-4">
              Create one
            </Link>
          </p>
          <div className="flex items-center justify-center gap-4 text-[11px] font-mono text-[#A3A3A3]">
            <Link to="/" className="hover:text-[#171717] transition-colors">Home</Link>
            <span>·</span>
            <Link to="/privacy" className="hover:text-[#171717] transition-colors">Privacy</Link>
            <span>·</span>
            <Link to="/terms" className="hover:text-[#171717] transition-colors">Terms</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
