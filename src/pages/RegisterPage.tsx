import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { AuthShell } from '../components/AuthShell';
import { OAuthButtons } from '../components/OAuthButtons';
import toast from 'react-hot-toast';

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
    <AuthShell
      mode="register"
      title="Create Account!!"
      footer={
        <p className="text-[13px] text-[#7A6A5F]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#2C221D] font-bold hover:underline underline-offset-4">
            Login
          </Link>
        </p>
      }
    >
      {/* Simple Warm Role Pill Toggle */}
      <div className="grid grid-cols-2 gap-2 mb-6 p-1 rounded-full bg-[#F3E7DB]">
        {(['candidate', 'recruiter'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`py-2 rounded-full text-xs font-bold capitalize transition-colors cursor-pointer ${
              role === r ? 'bg-[#2C221D] text-[#FBF7F2]' : 'text-[#6E5F55] hover:text-[#2C221D]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username */}
        <div className="relative">
          <label className="absolute -top-2.5 left-5 bg-[#FBF7F2] px-2 text-xs font-semibold text-[#6E5F55] z-10">
            Username
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#8E7D73] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value.replace(/\s+/g, '').toLowerCase());
                if (errors.username) setErrors({ ...errors, username: undefined });
              }}
              placeholder="Choose a username"
              className={`w-full rounded-full bg-transparent border ${
                errors.username ? 'border-rose-500' : 'border-[#8E7D73]/75 focus:border-[#2C221D]'
              } pl-11 pr-20 py-2.5 text-sm text-[#2C221D] placeholder:text-[#9A8A7E] focus:outline-none transition-colors`}
            />
            {username.length >= 3 && !usernameStatus.checking && (
              <span
                className={`absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold ${
                  usernameStatus.available ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {usernameStatus.available ? 'Available' : 'Taken'}
              </span>
            )}
          </div>
          {errors.username && <p className="text-rose-600 text-[11px] mt-1 ml-4">{errors.username}</p>}
        </div>

        {/* Email */}
        <div className="relative">
          <label className="absolute -top-2.5 left-5 bg-[#FBF7F2] px-2 text-xs font-semibold text-[#6E5F55] z-10">
            Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8E7D73] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              placeholder="Enter your email"
              className={`w-full rounded-full bg-transparent border ${
                errors.email ? 'border-rose-500' : 'border-[#8E7D73]/75 focus:border-[#2C221D]'
              } pl-11 pr-5 py-2.5 text-sm text-[#2C221D] placeholder:text-[#9A8A7E] focus:outline-none transition-colors`}
            />
          </div>
          {errors.email && <p className="text-rose-600 text-[11px] mt-1 ml-4">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="relative">
          <label className="absolute -top-2.5 left-5 bg-[#FBF7F2] px-2 text-xs font-semibold text-[#6E5F55] z-10">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#8E7D73] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors({ ...errors, password: undefined });
              }}
              placeholder="Min. 8 characters"
              className={`w-full rounded-full bg-transparent border ${
                errors.password ? 'border-rose-500' : 'border-[#8E7D73]/75 focus:border-[#2C221D]'
              } pl-11 pr-11 py-2.5 text-sm text-[#2C221D] placeholder:text-[#9A8A7E] focus:outline-none transition-colors`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8E7D73] hover:text-[#2C221D] transition-colors cursor-pointer"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-rose-600 text-[11px] mt-1 ml-4">{errors.password}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#FBE2CC] hover:bg-[#F5D2B2] text-[#2C221D] font-bold text-sm py-3 px-6 transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
        >
          {loading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating…
            </span>
          ) : (
            'Sign up'
          )}
        </button>
      </form>

      <div className="mt-4">
        <OAuthButtons />
      </div>
    </AuthShell>
  );
}
