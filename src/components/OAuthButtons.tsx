import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

interface OAuthConfig {
  google: { enabled: boolean; client_id: string | null };
  github: { enabled: boolean; client_id: string | null };
}

function generateState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const OAuthButtons: React.FC = () => {
  const [config, setConfig] = useState<OAuthConfig>({
    google: {
      enabled: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID),
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || null,
    },
    github: {
      enabled: Boolean(import.meta.env.VITE_GITHUB_CLIENT_ID),
      client_id: import.meta.env.VITE_GITHUB_CLIENT_ID || null,
    },
  });
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'github' | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<OAuthConfig>('/auth/oauth/config/')
      .then((res) => {
        if (active && res.data) {
          setConfig(res.data);
        }
      })
      .catch(() => {
        // Keep Vite env fallback silently if backend config isn't reachable yet
      });
    return () => {
      active = false;
    };
  }, []);

  const startOAuth = (provider: 'google' | 'github') => {
    const providerCfg = config[provider];
    if (!providerCfg?.enabled || !providerCfg?.client_id) {
      toast.error(
        `${provider === 'google' ? 'Google' : 'GitHub'} login is not configured yet. Add OAuth keys in .env.`
      );
      return;
    }

    setLoadingProvider(provider);
    const state = generateState();
    sessionStorage.setItem(`oauth_state_${provider}`, state);
    const redirectUri = `${window.location.origin}/auth/callback/${provider}`;

    if (provider === 'google') {
      const params = new URLSearchParams({
        client_id: providerCfg.client_id,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
      });
      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    } else {
      const params = new URLSearchParams({
        client_id: providerCfg.client_id,
        redirect_uri: redirectUri,
        scope: 'read:user user:email',
        state,
      });
      window.location.href = `https://github.com/login/oauth/authorize?${params.toString()}`;
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => startOAuth('google')}
          disabled={loadingProvider !== null}
          className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#F5F5F5] border border-[#E5E7EB] hover:border-[#D4D4D8] text-[#171717] text-[14px] font-medium py-2.5 px-4 rounded-lg transition-colors shadow-xs disabled:opacity-50"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.2-1.5 3.6-5.5 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c5.6 0 9.4-3.9 9.4-9.5 0-.6-.1-1.1-.2-1.6H12z"
            />
          </svg>
          <span>{loadingProvider === 'google' ? 'Redirecting…' : 'Continue with Google'}</span>
        </button>

        <button
          type="button"
          onClick={() => startOAuth('github')}
          disabled={loadingProvider !== null}
          className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#F5F5F5] border border-[#E5E7EB] hover:border-[#D4D4D8] text-[#171717] text-[14px] font-medium py-2.5 px-4 rounded-lg transition-colors shadow-xs disabled:opacity-50"
        >
          <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          <span>{loadingProvider === 'github' ? 'Redirecting…' : 'Continue with GitHub'}</span>
        </button>
      </div>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E5E7EB]" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-[#F5F5F5] px-3 text-[11px] font-mono uppercase tracking-widest text-[#737373]">
            or continue with email
          </span>
        </div>
      </div>
    </div>
  );
};
