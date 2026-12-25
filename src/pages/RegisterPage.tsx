import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Code2, Briefcase } from 'lucide-react';
import { api } from '../services/api';
import { OAuthButtons } from '../components/OAuthButtons';
import toast from 'react-hot-toast';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-neutral-200' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-blue-500' };
  return { score: 4, label: 'Strong', color: 'bg-emerald-500' };
}

export function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate');
  const [loading, setLoading] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{ checking: boolean; available?: boolean; error?: string }>({ checking: false });
  const [errors, setErrors] = useState<{ username?: string; email?: string; password?: string }>({});
  const navigate = useNavigate();

  const strength = getPasswordStrength(password);

  useEffect(() => {
    const val = username.trim();
    if (val.length < 3) {
      setUsernameStatus({ checking: false });
      return;
    }
    setUsernameStatus({ checking: true });
    const timer = setTimeout(() => {
      api
        .get(`/auth/check-username/?username=${encodeURIComponent(val)}`)
        .then((res) => setUsernameStatus({ checking: false, available: res.data.available, error: res.data.error }))
        .catch(() => setUsernameStatus({ checking: false }));
    }, 450);
    return () => clearTimeout(timer);
  }, [username]);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (username.trim().length < 3) newErrors.username = 'At least 3 characters';
    else if (usernameStatus.available === false) newErrors.username = usernameStatus.error || 'Already taken';
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Enter a valid email';
    if (password.length < 8) newErrors.password = 'At least 8 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.post('/auth/register/', { username: username.trim(), email: email.trim(), password, role });
      toast.success('Account created! Sign in to continue.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 py-8 relative overflow-hidden bg-[#FAFAFA]"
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
        className="w-full max-w-[410px] relative z-10"
      >
        {/* Centered Brand Mark */}
        <div className="flex flex-col items-center text-center mb-6">
          <Link
            to="/"
            className="w-11 h-11 rounded-2xl bg-[#171717] text-white flex items-center justify-center text-lg font-black shadow-lg shadow-black/15 hover:scale-105 transition-transform mb-4"
          >
            S
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#171717]">
            Create your account
          </h1>
          <p className="text-sm text-[#737373] mt-1">
            Prove your skills with verified credentials.
          </p>
        </div>

        {/* Minimal Floating Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 sm:p-7 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06]">
          <div className="mb-4">
            <OAuthButtons />
          </div>

          {/* Animated Role Switch */}
          <div className="relative grid grid-cols-2 bg-[#F4F4F5] rounded-xl p-1 mb-4">
            {(['candidate', 'recruiter'] as const).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`relative py-1.5 text-xs font-semibold capitalize rounded-lg transition-colors cursor-pointer z-10 inline-flex items-center justify-center gap-1.5 ${
                    active ? 'text-[#171717]' : 'text-[#737373] hover:text-[#171717]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="reg-role-pill"
                      className="absolute inset-0 rounded-lg bg-white shadow-xs -z-10"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  {r === 'candidate' ? <Code2 className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
                  {r}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Username */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[12px] font-medium text-[#525252]">Username</label>
                {usernameStatus.checking ? (
                  <span className="text-[11px] text-[#737373]">Checking…</span>
                ) : username.length >= 3 && usernameStatus.available ? (
                  <span className="text-[11px] text-emerald-600 font-medium">Available</span>
                ) : username.length >= 3 && usernameStatus.available === false ? (
                  <span className="text-[11px] text-rose-600 font-medium">Taken</span>
                ) : null}
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.replace(/\s+/g, '').toLowerCase());
                  if (errors.username) setErrors({ ...errors, username: undefined });
                }}
                placeholder="alexdev"
                className={`w-full bg-[#FAFAFA] focus:bg-white border ${
                  errors.username
                    ? 'border-rose-400 focus:ring-rose-500/15'
                    : 'border-[#E5E7EB] focus:border-[#171717] focus:ring-black/[0.06]'
                } text-[#171717] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-4 placeholder:text-[#A3A3A3] transition-all`}
              />
              {errors.username && <p className="text-rose-600 text-[11px] mt-1">{errors.username}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[12px] font-medium text-[#525252] mb-1">Email</label>
              <input
                type="email"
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
                } text-[#171717] text-sm rounded-xl px-3.5 py-2 focus:outline-none focus:ring-4 placeholder:text-[#A3A3A3] transition-all`}
              />
              {errors.email && <p className="text-rose-600 text-[11px] mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[12px] font-medium text-[#525252]">Password</label>
                {password && (
                  <span className="text-[11px] font-mono text-[#737373]">{strength.label}</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: undefined });
                  }}
                  placeholder="Min. 8 characters"
                  className={`w-full bg-[#FAFAFA] focus:bg-white border ${
                    errors.password
                      ? 'border-rose-400 focus:ring-rose-500/15'
                      : 'border-[#E5E7EB] focus:border-[#171717] focus:ring-black/[0.06]'
                  } text-[#171717] text-sm rounded-xl px-3.5 py-2 pr-10 focus:outline-none focus:ring-4 placeholder:text-[#A3A3A3] transition-all`}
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
              {password && (
                <div className="grid grid-cols-4 gap-1 mt-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 rounded-full transition-colors ${
                        strength.score >= level ? strength.color : 'bg-neutral-200'
                      }`}
                    />
                  ))}
                </div>
              )}
              {errors.password && <p className="text-rose-600 text-[11px] mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group w-full inline-flex items-center justify-center gap-2 bg-[#171717] hover:bg-[#262626] text-white font-semibold py-2.5 px-4 rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-50 text-sm cursor-pointer mt-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating…
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mt-5 text-center space-y-2.5">
          <p className="text-sm text-[#737373]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#171717] font-semibold hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
          <p className="text-[11px] text-[#A3A3A3]">
            By continuing, you agree to our{' '}
            <Link to="/terms" className="hover:text-[#171717] underline underline-offset-2">Terms</Link> &{' '}
            <Link to="/privacy" className="hover:text-[#171717] underline underline-offset-2">Privacy Policy</Link>.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
