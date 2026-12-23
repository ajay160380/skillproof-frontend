import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserCheck, Briefcase, CheckCircle2, AlertCircle, Lock, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Loader } from '../components/Loader';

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
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <h1 className="text-xl font-semibold text-[#171717]">Sign-in Failed</h1>
          <p className="text-sm text-[#737373]">{error}</p>
          <button
            onClick={() => navigate('/login', { replace: true })}
            className="mt-2 px-5 py-2.5 bg-[#171717] hover:bg-[#262626] text-white rounded-lg text-sm font-medium transition-colors"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  if (onboardingToken && oauthProfile) {
    const inputClass =
      'w-full bg-[#FAFAFA] border border-[#E5E7EB] focus:border-[#171717] focus:bg-white text-[#171717] text-[14px] rounded-xl px-3.5 py-2.5 focus:outline-none placeholder:text-[#A3A3A3] transition-colors';

    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white border border-[#E5E7EB] rounded-2xl p-7 sm:p-8 shadow-[0_8px_30px_-10px_rgba(0,0,0,0.08)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center font-bold text-sm shadow-sm">
              S
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#171717] tracking-tight">Complete your account</h1>
              <p className="text-xs text-[#737373]">
                Signed in via {oauthProfile.provider === 'google' ? 'Google' : 'GitHub'} · Choose your role & profile details
              </p>
            </div>
          </div>

          <form onSubmit={handleCompleteOnboarding} className="space-y-4">
            {/* Role Selector */}
            <div>
              <label className="block text-[12px] font-semibold text-[#404040] mb-2">I am joining as a *</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('candidate')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    role === 'candidate'
                      ? 'bg-[#171717] border-[#171717] text-white shadow-sm'
                      : 'bg-[#FAFAFA] border-[#E5E7EB] text-[#404040] hover:border-[#D4D4D8]'
                  }`}
                >
                  <UserCheck size={18} className={role === 'candidate' ? 'text-[#34d399]' : 'text-[#737373]'} />
                  <div className="text-[13.5px] font-semibold mt-2">Candidate</div>
                  <div className={`text-[11px] mt-0.5 ${role === 'candidate' ? 'text-white/75' : 'text-[#737373]'}`}>
                    Build profile & get hired
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('recruiter')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    role === 'recruiter'
                      ? 'bg-[#171717] border-[#171717] text-white shadow-sm'
                      : 'bg-[#FAFAFA] border-[#E5E7EB] text-[#404040] hover:border-[#D4D4D8]'
                  }`}
                >
                  <Briefcase size={18} className={role === 'recruiter' ? 'text-[#34d399]' : 'text-[#737373]'} />
                  <div className="text-[13.5px] font-semibold mt-2">Recruiter</div>
                  <div className={`text-[11px] mt-0.5 ${role === 'recruiter' ? 'text-white/75' : 'text-[#737373]'}`}>
                    Post jobs & hire talent
                  </div>
                </button>
              </div>
            </div>

            {/* Verified Email */}
            <div>
              <label className="text-[12px] font-semibold text-[#404040] mb-1.5 flex items-center gap-1.5">
                Verified Email ID <Lock size={11} className="text-[#A3A3A3]" />
              </label>
              <input
                type="email"
                value={oauthProfile.email}
                disabled
                className="w-full bg-[#F0F2F5] border border-[#E5E7EB] text-[#737373] text-[14px] rounded-xl px-3.5 py-2.5 cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#404040] mb-1.5">Full Name *</label>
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
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[12px] font-semibold text-[#404040]">Username *</label>
                  {!usernameStatus.checking && usernameStatus.available === true && (
                    <span className="text-[10.5px] font-medium text-[#43A047] flex items-center gap-0.5">
                      <CheckCircle2 size={11} /> Free
                    </span>
                  )}
                  {!usernameStatus.checking && usernameStatus.available === false && (
                    <span className="text-[10.5px] font-medium text-[#E53935] flex items-center gap-0.5">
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

            {/* If signed in with Google, ask for optional GitHub URL */}
            {oauthProfile.provider === 'google' && (
              <div>
                <label className="block text-[12px] font-semibold text-[#404040] mb-1.5">
                  GitHub Profile URL <span className="font-normal text-[#A3A3A3]">(optional — skip if you don&apos;t have one)</span>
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

            <div>
              <label className="block text-[12px] font-semibold text-[#404040] mb-1.5">
                Headline <span className="font-normal text-[#A3A3A3]">(optional)</span>
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={
                  role === 'recruiter'
                    ? 'e.g. Technical Recruiter · Hiring Engineers'
                    : 'e.g. Full-Stack Developer · Django & React'
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#404040] mb-1.5">
                {role === 'recruiter' ? 'Company Name' : 'College / Company'}{' '}
                <span className="font-normal text-[#A3A3A3]">(optional)</span>
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={role === 'recruiter' ? 'e.g. TechCorp Inc.' : 'e.g. BBD University'}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting || usernameStatus.checking || usernameStatus.available === false}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] hover:opacity-95 text-white text-[14px] font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Creating Account...' : 'Create Account & Continue'}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-6">
      <Loader text={`Completing ${provider === 'google' ? 'Google' : 'GitHub'} sign-in...`} size="lg" />
    </div>
  );
}
