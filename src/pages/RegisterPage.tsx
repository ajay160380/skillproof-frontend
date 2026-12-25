import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck, Code2, Briefcase } from 'lucide-react';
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

  const roleFeatures =
    role === 'candidate'
      ? [
          { title: 'Resume-matched challenges', desc: 'Get non-repeating problems tailored to your real skills.' },
          { title: 'Live sandbox scoring', desc: 'Test your code before submitting with instant case results.' },
          { title: 'Signed shareable badges', desc: 'Export printable PDF credentials recruiters can verify.' },
        ]
      : [
          { title: 'Skill-verified talent pool', desc: 'Compare candidates by real scores instead of keyword dumps.' },
          { title: 'Assessment-linked roles', desc: 'Attach required skill tests directly to every job listing.' },
          { title: 'Direct interview invites', desc: 'Reach top performers without endless screening loops.' },
        ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col lg:flex-row">
      {/* Left: Compact Form (fits cleanly inside laptop viewport) */}
      <div className="flex-1 flex flex-col justify-between px-6 sm:px-12 lg:px-16 py-6 max-w-xl mx-auto w-full">
        <Link to="/" className="inline-flex items-center gap-2.5 w-fit group">
          <div className="w-8 h-8 rounded-lg bg-[#171717] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="text-[#171717] font-bold text-base tracking-tight">SkillProof</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="my-5"
        >
          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">Create your account</h1>
            <p className="text-[#525252] text-sm mt-1">Start building your verified skill profile.</p>
          </div>

          <div className="mb-4">
            <OAuthButtons />
          </div>

          {/* Animated Sliding Role Toggle */}
          <div className="relative grid grid-cols-2 bg-white border border-[#E5E7EB] rounded-xl p-1 mb-4">
            {(['candidate', 'recruiter'] as const).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`relative py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer z-10 inline-flex items-center justify-center gap-1.5 ${
                    active ? 'text-white' : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="register-role-pill"
                      className="absolute inset-0 rounded-lg bg-[#171717] -z-10"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  {r === 'candidate' ? <Code2 className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
                  {r}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Username */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#525252]">
                  Username
                </label>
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
                className={`w-full bg-white border ${
                  errors.username ? 'border-rose-400' : 'border-[#E5E7EB] focus:border-[#171717]'
                } text-[#171717] text-sm rounded-xl px-4 py-2 focus:outline-none placeholder:text-[#A3A3A3] transition-colors`}
              />
              {errors.username && <p className="text-rose-600 text-[11px] mt-1">{errors.username}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[11px] font-mono font-semibold uppercase tracking-wider text-[#525252] mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
                placeholder="you@example.com"
                className={`w-full bg-white border ${
                  errors.email ? 'border-rose-400' : 'border-[#E5E7EB] focus:border-[#171717]'
                } text-[#171717] text-sm rounded-xl px-4 py-2 focus:outline-none placeholder:text-[#A3A3A3] transition-colors`}
              />
              {errors.email && <p className="text-rose-600 text-[11px] mt-1">{errors.email}</p>}
            </div>

            {/* Password + Live Strength Bar */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#525252]">
                  Password
                </label>
                {password && (
                  <span className="text-[11px] font-mono font-semibold text-[#525252]">{strength.label}</span>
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
                  className={`w-full bg-white border ${
                    errors.password ? 'border-rose-400' : 'border-[#E5E7EB] focus:border-[#171717]'
                  } text-[#171717] text-sm rounded-xl px-4 py-2 pr-11 focus:outline-none placeholder:text-[#A3A3A3] transition-colors`}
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
              className="group w-full inline-flex items-center justify-center gap-2 bg-[#171717] hover:bg-[#262626] text-white font-semibold py-2.5 px-4 rounded-xl transition-all disabled:opacity-50 text-sm mt-2 cursor-pointer"
            >
              {loading ? (
                <span>Creating account…</span>
              ) : (
                <>
                  Create {role} account
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-[#525252]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#171717] font-semibold hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </motion.div>

        <p className="text-[11px] text-[#737373] leading-relaxed">
          By signing up, you agree to our{' '}
          <Link to="/terms" className="text-[#171717] underline underline-offset-2">Terms</Link> and{' '}
          <Link to="/privacy" className="text-[#171717] underline underline-offset-2">Privacy Policy</Link>.
        </p>
      </div>

      {/* Right: Dynamic Interactive Dark Role Preview */}
      <div className="hidden lg:flex flex-1 bg-[#0B0B0D] text-white relative overflow-hidden items-center justify-center p-12 xl:p-16">
        <div className="absolute -top-24 left-12 w-96 h-96 bg-emerald-500/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-[110px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={role}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="space-y-8"
            >
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-400 mb-3">
                  {role === 'candidate' ? 'For Engineers & Students' : 'For Hiring Teams'}
                </p>
                <h2 className="text-3xl font-semibold tracking-tight leading-tight">
                  {role === 'candidate' ? 'Prove what you can build.' : 'Hire on verified signal.'}
                </h2>
                <p className="text-sm text-neutral-400 leading-relaxed mt-3">
                  {role === 'candidate'
                    ? 'Replace unverified bullet points with sandbox-tested scores and signed credentials.'
                    : 'Stop guessing from PDF resumes. Review real assessment outcomes in one place.'}
                </p>
              </div>

              <div className="space-y-5 pt-2 border-t border-white/10">
                {roleFeatures.map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5 pt-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-white/10 flex items-center gap-2 text-xs font-mono text-neutral-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                HMAC-SHA256 signed badges · Private browser camera checks
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
