import React, { useEffect, useState } from 'react';
import { Loader2, ArrowUpRight } from 'lucide-react';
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
      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={() => startOAuth('google')}
          disabled={loadingProvider !== null}
          className="group flex-1 inline-flex items-center justify-center gap-2.5 whitespace-nowrap bg-white hover:bg-[#FAFAFA] ring-1 ring-black/[0.08] hover:ring-black/[0.18] text-[#171717] text-[13.5px] font-semibold py-2.5 px-4 rounded-xl transition-all shadow-[0_2px_6px_-2px_rgba(0,0,0,0.06)] hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.12)] hover:-translate-y-[1px] active:translate-y-0 disabled:opacity-50 cursor-pointer"
        >
          {loadingProvider === 'google' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#525252]" />
          ) : (
            <svg className="w-[17px] h-[17px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          <span>{loadingProvider === 'google' ? 'Connecting…' : 'Google'}</span>
          {loadingProvider !== 'google' && (
            <ArrowUpRight className="w-3.5 h-3.5 text-[#A3A3A3] opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" />
          )}
        </button>

        <button
          type="button"
          onClick={() => startOAuth('github')}
          disabled={loadingProvider !== null}
          className="group flex-1 inline-flex items-center justify-center gap-2.5 whitespace-nowrap bg-[#171717] hover:bg-[#262626] ring-1 ring-[#171717] text-white text-[13.5px] font-semibold py-2.5 px-4 rounded-xl transition-all shadow-[0_2px_8px_-2px_rgba(0,0,0,0.2)] hover:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.3)] hover:-translate-y-[1px] active:translate-y-0 disabled:opacity-50 cursor-pointer"
        >
          {loadingProvider === 'github' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <svg className="w-[17px] h-[17px] shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          )}
          <span>{loadingProvider === 'github' ? 'Connecting…' : 'GitHub'}</span>
          {loadingProvider !== 'github' && (
            <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" />
          )}
        </button>
      </div>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-100" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-[10px] font-mono uppercase tracking-[0.18em] text-[#A3A3A3]">
            or continue with email
          </span>
        </div>
      </div>
    </div>
  );
};
