import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserCheck, Briefcase, CheckCircle2, AlertCircle, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Loader } from '../components/Loader';
import { Logo } from '../components/Logo';

interface OnboardingProfile {
  provider: 'google' | 'github';
  email: string;
  full_name: string;
  github_url?: string | null;
  suggested_username: string;
}

export function OAuthCallbackPage() {
  const { provider } = useParams<{ provider: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const calledRef = useRef(false);

  // Onboarding state for NEW OAuth users
  const [onboardingToken, setOnboardingToken] = useState<string | null>(null);
  const [oauthProfile, setOauthProfile] = useState<OnboardingProfile | null>(null);
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [headline, setHeadline] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    error?: string;
  }>({ checking: false });

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    const normalizedProvider = provider === 'google' || provider === 'github' ? provider : null;
    if (!normalizedProvider) {
      setError('Unsupported authentication provider.');
      return;
    }

    const oauthError = searchParams.get('error');
    if (oauthError) {
      setError(`Sign-in cancelled or failed (${oauthError}).`);
      return;
    }

    const code = searchParams.get('code');
    const returnedState = searchParams.get('state');
    const savedState = sessionStorage.getItem(`oauth_state_${normalizedProvider}`);
    sessionStorage.removeItem(`oauth_state_${normalizedProvider}`);

    if (!code) {
      setError('Missing authorization code from provider.');
      return;
    }
    if (!returnedState || !savedState || returnedState !== savedState) {
      setError('Invalid OAuth state. Please try signing in again.');
      return;
    }

    const redirectUri = `${window.location.origin}/auth/callback/${normalizedProvider}`;

    api
      .post(`/auth/oauth/${normalizedProvider}/`, { code, redirect_uri: redirectUri })
      .then((res) => {
        if (res.data.needs_onboarding) {
          const p: OnboardingProfile = res.data.profile;
          setOnboardingToken(res.data.onboarding_token);
          setOauthProfile(p);
          setFullName(p.full_name || '');
          setUsername(p.suggested_username || '');
          setGithubUrl(p.github_url || '');
          return;
        }

        const { user, access, refresh } = res.data;
        login(user, access, refresh);
        toast.success(`Signed in with ${normalizedProvider === 'google' ? 'Google' : 'GitHub'}`);
        if (user.role === 'recruiter') {
          navigate('/recruiter', { replace: true });
        } else if (['admin', 'superadmin', 'manager', 'auditor'].includes(user.role)) {
          navigate('/admin', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      })
      .catch((err) => {
        const msg = err.response?.data?.error || 'Could not complete social sign-in.';
        setError(msg);
      });
  }, [provider, searchParams, navigate, login]);

  // Live username availability check during onboarding
  useEffect(() => {
    if (!oauthProfile) return;
    const trimmed = username.trim();
    if (trimmed.length < 3) {
      setUsernameStatus({ checking: false, available: false, error: 'Min. 3 characters' });
      return;
    }
    setUsernameStatus({ checking: true });
    const timer = setTimeout(() => {
      api
        .get(`/auth/check-username/?username=${encodeURIComponent(trimmed)}`)
        .then((res) =>
          setUsernameStatus({
            checking: false,
            available: res.data.available,
            error: res.data.error,
          })
        )
        .catch(() => setUsernameStatus({ checking: false }));
    }, 350);
    return () => clearTimeout(timer);
  }, [username, oauthProfile]);

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardingToken) return;
    if (usernameStatus.available === false) {
      toast.error(usernameStatus.error || 'Please choose an available username.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/auth/oauth/complete/', {
        onboarding_token: onboardingToken,
        role,
        username: username.trim(),
        full_name: fullName.trim(),
        github_url: githubUrl.trim(),
        headline: headline.trim(),
        company_name: companyName.trim(),
      });
      const { user, access, refresh } = res.data;
      login(user, access, refresh);
      toast.success(`Welcome to SkillProof, ${user.full_name || user.username}!`);
      navigate(user.role === 'recruiter' ? '/recruiter' : '/dashboard', { replace: true });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Could not create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#FBF7F2] flex flex-col justify-between px-6 py-6">
        <header className="w-full max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="outline-none">
            <Logo theme="dark" size="md" />
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center py-10">
          <div className="max-w-md w-full bg-white border border-[#EAE0D5] rounded-3xl p-8 text-center space-y-4 shadow-sm">
            <h1 className="text-xl font-bold text-[#2C221D]">Sign-in Failed</h1>
            <p className="text-sm text-[#7A6A5F]">{error}</p>
            <button
              onClick={() => navigate('/login', { replace: true })}
              className="mt-2 px-6 py-2.5 bg-[#FBE2CC] hover:bg-[#F7D3B5] text-[#2C221D] rounded-full text-sm font-bold transition-colors cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        </div>
        <div />
      </div>
    );
  }

  if (onboardingToken && oauthProfile) {
    const inputClass =
      'w-full bg-transparent border border-[#CFC4BA] focus:border-[#2C221D] focus:bg-white/70 text-[#2C221D] text-[13.5px] rounded-full px-4 py-2.5 focus:outline-none placeholder:text-[#A89A90] transition-colors';

    const providerLabel = oauthProfile.provider === 'google' ? 'Google' : 'GitHub';

    return (
      <div className="min-h-screen w-full bg-[#FBF7F2] text-[#2C221D] flex flex-col overflow-x-hidden">
        {/* Top Bar with unified SkillProof logo */}
        <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 pt-5 flex items-center justify-between">
          <Link to="/" className="outline-none">
            <Logo theme="dark" size="md" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5F55] hover:text-[#2C221D] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to login
          </Link>
        </header>

        {/* Main Split Layout */}
        <div className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Clean Onboarding Form */}
          <div className="lg:col-span-6 xl:col-span-6">
            <div className="max-w-[460px] mx-auto lg:mx-0">
              <div className="mb-5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold mb-3">
                  <CheckCircle2 size={12} />
                  Signed in via {providerLabel}
                </div>
                <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-[-0.03em] text-[#2C221D] leading-tight">
                  Complete your account
                </h1>
                <p className="text-sm text-[#7A6A5F] mt-1">
                  Pick your role and add a few quick details to get started.
                </p>
              </div>

              <form onSubmit={handleCompleteOnboarding} className="space-y-3.5">
                {/* Warm Pill Role Toggle */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#6E5F55] mb-1.5">
                    I am joining as a *
                  </label>
                  <div className="grid grid-cols-2 p-1 rounded-full bg-[#F1E8DF] gap-1">
                    <button
                      type="button"
                      onClick={() => setRole('candidate')}
                      className={`py-2 px-3 rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        role === 'candidate'
                          ? 'bg-[#2C221D] text-[#FBF7F2] shadow-sm'
                          : 'text-[#6E5F55] hover:text-[#2C221D]'
                      }`}
                    >
                      <UserCheck size={14} />
                      Candidate
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('recruiter')}
                      className={`py-2 px-3 rounded-full text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        role === 'recruiter'
                          ? 'bg-[#2C221D] text-[#FBF7F2] shadow-sm'
                          : 'text-[#6E5F55] hover:text-[#2C221D]'
                      }`}
                    >
                      <Briefcase size={14} />
                      Recruiter
                    </button>
                  </div>
                </div>

                {/* Verified Email */}
                <div>
                  <label className="text-[11px] font-semibold text-[#6E5F55] mb-1 flex items-center gap-1.5">
                    Verified Email ID <Lock size={10} className="text-[#9A8A7E]" />
                  </label>
                  <input
                    type="email"
                    value={oauthProfile.email}
                    disabled
                    className="w-full bg-[#F1E8DF]/70 border border-[#E3D8CC] text-[#7A6A5F] text-[13.5px] rounded-full px-4 py-2.5 cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6E5F55] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-[#6E5F55]">Username *</label>
                      {!usernameStatus.checking && usernameStatus.available === true && (
                        <span className="text-[10.5px] font-semibold text-emerald-700 flex items-center gap-0.5">
                          <CheckCircle2 size={11} /> Free
                        </span>
                      )}
                      {!usernameStatus.checking && usernameStatus.available === false && (
                        <span className="text-[10.5px] font-semibold text-red-600 flex items-center gap-0.5">
                          <AlertCircle size={11} /> {usernameStatus.error || 'Taken'}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username"
                      className={inputClass}
                    />
                  </div>
                </div>

                {oauthProfile.provider === 'google' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6E5F55] mb-1">
                      GitHub Profile URL <span className="font-normal text-[#9A8A7E]">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/your-username"
                      className={inputClass}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6E5F55] mb-1">
                      Headline <span className="font-normal text-[#9A8A7E]">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder={
                        role === 'recruiter'
                          ? 'Technical Recruiter'
                          : 'Full-Stack Developer'
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6E5F55] mb-1">
                      {role === 'recruiter' ? 'Company' : 'College / Company'}{' '}
                      <span className="font-normal text-[#9A8A7E]">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder={role === 'recruiter' ? 'TechCorp Inc.' : 'BBD University'}
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || usernameStatus.checking || usernameStatus.available === false}
                  className="w-full mt-2 py-3 px-5 rounded-full bg-[#FBE2CC] hover:bg-[#F7D3B5] text-[#2C221D] text-[14px] font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating Account...' : 'Create Account & Continue'}
                  <ArrowRight size={16} />
                </button>
              </form>
            </div>
          </div>

          {/* Right: Peach Arch + Transparent Cutout Character */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-6 flex-col items-center justify-center">
            <div className="relative w-[340px] xl:w-[380px] h-[440px] xl:h-[470px] rounded-t-full rounded-b-[36px] bg-gradient-to-b from-[#FCE7D4] to-[#F9DAC0] flex items-end justify-center overflow-visible">
              <div className="w-[70%] h-8 rounded-full bg-[#C89B78]/25 blur-xl absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none" />
              <img
                src={role === 'recruiter' ? '/characters/recruiter.jpg' : '/auth-developer.png'}
                alt={role === 'recruiter' ? 'Recruiter reviewing candidates' : 'Developer ready to start'}
                className={`relative z-10 w-[400px] xl:w-[440px] max-w-none object-contain translate-y-2 -translate-x-3 select-none pointer-events-none drop-shadow-[0_20px_34px_rgba(44,34,29,0.12)] ${
                  role === 'recruiter' ? 'mix-blend-multiply w-[320px] xl:w-[340px] translate-x-0' : ''
                }`}
              />
            </div>
            <p className="mt-4 text-xs font-mono text-[#8B7B6F] text-center">
              {role === 'recruiter'
                ? 'Post roles & review HMAC-verified talent.'
                : 'Almost done — your verified profile is one click away.'}
            </p>
          </div>
        </div>

        {/* Minimal Footer */}
        <footer className="w-full max-w-6xl mx-auto px-6 sm:px-10 pb-4 flex items-center justify-between text-[11px] font-mono text-[#9A8A7E]">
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

  return (
    <div className="min-h-screen bg-[#FBF7F2] flex items-center justify-center px-6">
      <Loader text={`Completing ${provider === 'google' ? 'Google' : 'GitHub'} sign-in...`} size="lg" />
    </div>
  );
}
