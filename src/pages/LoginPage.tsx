import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { AuthShell } from '../components/AuthShell';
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
    <AuthShell
      mode="login"
      title="Welcome Back!!"
      footer={
        <p className="text-[13px] text-[#7A6A5F]">
          Don’t have an account?{' '}
          <Link to="/register" className="text-[#2C221D] font-bold hover:underline underline-offset-4">
            Sign up
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Floating Label Pill Input: Email */}
        <div className="relative">
          <label className="absolute -top-2.5 left-5 bg-[#FBF7F2] px-2 text-xs font-semibold text-[#6E5F55] z-10">
            Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8E7D73] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: undefined });
              }}
              placeholder="Enter your email"
              className={`w-full rounded-full bg-transparent border ${
                errors.email ? 'border-rose-500' : 'border-[#8E7D73]/75 focus:border-[#2C221D]'
              } pl-11 pr-5 py-3 text-sm text-[#2C221D] placeholder:text-[#9A8A7E] focus:outline-none transition-colors`}
            />
          </div>
          {errors.email && <p className="text-rose-600 text-[11px] mt-1 ml-4">{errors.email}</p>}
        </div>

        {/* Floating Label Pill Input: Password */}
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
              placeholder="Enter your password"
              className={`w-full rounded-full bg-transparent border ${
                errors.password ? 'border-rose-500' : 'border-[#8E7D73]/75 focus:border-[#2C221D]'
              } pl-11 pr-11 py-3 text-sm text-[#2C221D] placeholder:text-[#9A8A7E] focus:outline-none transition-colors`}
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
              Signing in…
            </span>
          ) : (
            'Login'
          )}
        </button>
      </form>

      <div className="mt-5">
        <OAuthButtons />
      </div>
    </AuthShell>
  );
}
