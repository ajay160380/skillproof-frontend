import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Loader } from '../components/Loader';

export function OAuthCallbackPage() {
  const { provider } = useParams<{ provider: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const calledRef = useRef(false);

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
        const { user, access, refresh, created } = res.data;
        login(user, access, refresh);
        toast.success(
          created
            ? `Account created with ${normalizedProvider === 'google' ? 'Google' : 'GitHub'}!`
            : `Signed in with ${normalizedProvider === 'google' ? 'Google' : 'GitHub'}`
        );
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

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-6">
      {error ? (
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
      ) : (
        <Loader text={`Completing ${provider === 'google' ? 'Google' : 'GitHub'} sign-in...`} size="lg" />
      )}
    </div>
  );
}
