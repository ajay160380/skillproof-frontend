import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  User as UserIcon,
  Link2,
  Bell,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  LogOut,
  Save,
  Lock,
  Globe,
  MapPin,
  Building2,
  Moon,
  Sun,
  Music,
  Volume2,
  Play,
  Trash2,
  X,
} from 'lucide-react';
import {
  RINGTONE_OPTIONS,
  loadAudioPrefs,
  saveAudioPrefs,
  playRingtone,
  startAmbientMusic,
  stopAmbientMusic,
  setAmbientVolume,
  type AudioPrefs,
  type RingtoneId,
} from '../../utils/sound';

const GithubIcon = () => (
  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);
import { safeUrl } from '../../utils/safeUrl';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { PremiumToggle } from '../PremiumToggle';

interface SettingsFormState {
  full_name: string;
  username: string;
  headline: string;
  bio: string;
  location: string;
  company_name: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
}

const PREFS_KEY = 'skillproof_user_prefs';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return {
    emailNotifications: true,
    profileVisibility: true,
    showStreak: true,
    weeklyDigest: false,
  };
}

export const SettingsPanel: React.FC = () => {
  const { user, setUser, logout } = useAuthStore();
  const navigate = useNavigate();

  const [form, setForm] = useState<SettingsFormState>({
    full_name: '',
    username: '',
    headline: '',
    bio: '',
    location: '',
    company_name: '',
    github_url: '',
    linkedin_url: '',
    website_url: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingLinks, setSavingLinks] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    error?: string;
  }>({ checking: false });
  const [prefs, setPrefs] = useState(loadPrefs);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('skillproof_theme') === 'dark' || document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleToggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('skillproof_theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
    toast.success(`${next ? 'Dark' : 'Light'} mode enabled`);
  };

  // Sync latest user details from backend on mount
  useEffect(() => {
    api
      .get('/auth/me/')
      .then((res) => {
        const u = res.data;
        setUser(u);
        setForm({
          full_name: u.full_name || '',
          username: u.username || '',
          headline: u.headline || '',
          bio: u.bio || '',
          location: u.location || '',
          company_name: u.company_name || '',
          github_url: u.github_url || '',
          linkedin_url: u.linkedin_url || '',
          website_url: u.website_url || '',
        });
      })
      .catch(() => {
        if (user) {
          setForm({
            full_name: (user as any).full_name || '',
            username: user.username || '',
            headline: (user as any).headline || '',
            bio: (user as any).bio || '',
            location: (user as any).location || '',
            company_name: (user as any).company_name || '',
            github_url: (user as any).github_url || '',
            linkedin_url: (user as any).linkedin_url || '',
            website_url: (user as any).website_url || '',
          });
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced username availability check
  useEffect(() => {
    const trimmed = form.username.trim();
    if (!trimmed || trimmed.toLowerCase() === (user?.username || '').toLowerCase()) {
      setUsernameStatus({ checking: false });
      return;
    }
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
    }, 400);
    return () => clearTimeout(timer);
  }, [form.username, user?.username]);

  const updateField = (field: keyof SettingsFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameStatus.available === false) {
      toast.error(usernameStatus.error || 'Username is already taken.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.patch('/auth/me/', {
        full_name: form.full_name.trim(),
        username: form.username.trim(),
        headline: form.headline.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
        company_name: form.company_name.trim(),
      });
      setUser(res.data);
      toast.success('Profile settings saved!');
    } catch (err: any) {
      const data = err.response?.data;
      const firstErr =
        typeof data === 'object' && data !== null
          ? Object.values(data).flat()[0]
          : null;
      toast.error((firstErr as string) || 'Could not update profile settings.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLinks(true);
    const normalizeUrl = (val: string) => {
      const v = val.trim();
      if (!v) return '';
      if (v.startsWith('http://') || v.startsWith('https://')) return v;
      return `https://${v}`;
    };
    try {
      const res = await api.patch('/auth/me/', {
        github_url: normalizeUrl(form.github_url),
        linkedin_url: normalizeUrl(form.linkedin_url),
        website_url: normalizeUrl(form.website_url),
      });
      setUser(res.data);
      setForm((prev) => ({
        ...prev,
        github_url: res.data.github_url || '',
        linkedin_url: res.data.linkedin_url || '',
        website_url: res.data.website_url || '',
      }));
      toast.success('Connected accounts & links updated!');
    } catch (err: any) {
      const data = err.response?.data;
      const firstErr =
        typeof data === 'object' && data !== null
          ? Object.values(data).flat()[0]
          : null;
      toast.error((firstErr as string) || 'Please enter valid URLs (e.g. https://github.com/username).');
    } finally {
      setSavingLinks(false);
    }
  };

  const togglePref = (key: keyof typeof prefs, label: string) => {
    setPrefs((prev: typeof prefs) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      toast.success(`${label} ${next[key] ? 'enabled' : 'disabled'}`);
      return next;
    });
  };

  const publicProfileUrl = user?.username
    ? `${window.location.origin}/profile/${user.username}`
    : '';

  const handleCopyUrl = () => {
    if (!publicProfileUrl) return;
    navigator.clipboard.writeText(publicProfileUrl);
    setCopiedUrl(true);
    toast.success('Public profile URL copied!');
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const inputClass =
    'w-full bg-[#FAFAFA] border border-[#E5E7EB] focus:border-[#171717] focus:bg-white text-[#171717] text-[14px] rounded-xl px-3.5 py-2.5 focus:outline-none placeholder:text-[#A3A3A3] transition-colors';
  const labelClass = 'block text-[12px] font-semibold text-[#404040] mb-1.5';
  const cardClass =
    'bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]';
  const iconBadgeClass =
    'w-10 h-10 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center shadow-[0_4px_12px_-2px_rgba(23,23,23,0.28)] shrink-0';

  const joinedDate = (user as any)?.created_at
    ? new Date((user as any).created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-8 lg:px-10 py-6 pb-16 space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-[#171717] tracking-tight">Settings</h2>
          <p className="text-sm text-[#737373] mt-1">
            Manage your profile, username, connected GitHub & social accounts, and preferences.
          </p>
        </div>
        {publicProfileUrl && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F5F5] border border-[#E5E7EB] text-[12.5px] font-medium text-[#404040] transition-colors shadow-xs"
            >
              {copiedUrl ? <CheckCircle2 size={14} className="text-[#43A047]" /> : <Copy size={14} />}
              {copiedUrl ? 'Copied' : 'Copy Profile Link'}
            </button>
            <a
              href={`/profile/${user?.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] text-white text-[12.5px] font-medium transition-colors shadow-xs"
            >
              View Public
              <ExternalLink size={13} />
            </a>
          </div>
        )}
      </div>

      {/* 1. Profile & Identity */}
      <form onSubmit={handleSaveProfile} className={cardClass}>
        <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-[#F0F2F5]">
          <div className={iconBadgeClass}>
            <UserIcon size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#171717]">Profile & Identity</h3>
            <p className="text-xs text-[#737373]">Update how your name, username, and bio appear on SkillProof.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Full Name */}
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
              placeholder="Ajay Vishwakarma"
              className={inputClass}
            />
          </div>

          {/* Username */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-semibold text-[#404040]">Username</label>
              {usernameStatus.checking && (
                <span className="text-[11px] text-[#737373]">Checking...</span>
              )}
              {!usernameStatus.checking && usernameStatus.available === true && (
                <span className="text-[11px] font-medium text-[#43A047] flex items-center gap-1">
                  <CheckCircle2 size={12} /> Available
                </span>
              )}
              {!usernameStatus.checking && usernameStatus.available === false && (
                <span className="text-[11px] font-medium text-[#E53935] flex items-center gap-1">
                  <AlertCircle size={12} /> {usernameStatus.error || 'Taken'}
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] text-sm font-mono">@</span>
              <input
                type="text"
                value={form.username}
                onChange={(e) => updateField('username', e.target.value)}
                placeholder="ajaykumar"
                className={`${inputClass} pl-8`}
              />
            </div>
          </div>

          {/* Email (Read-only for security) */}
          <div>
            <label className={`${labelClass} flex items-center gap-1.5`}>
              Email Address
              <Lock size={11} className="text-[#A3A3A3]" />
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full bg-[#F0F2F5] border border-[#E5E7EB] text-[#737373] text-[14px] rounded-xl px-3.5 py-2.5 cursor-not-allowed"
            />
            <p className="text-[11px] text-[#A3A3A3] mt-1">Email is locked for account & OAuth security.</p>
          </div>

          {/* Role */}
          <div>
            <label className={labelClass}>Account Role</label>
            <div className="w-full bg-[#F0F2F5] border border-[#E5E7EB] rounded-xl px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-[14px] font-medium text-[#404040] capitalize">
                {user?.role || 'candidate'}
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#43A047] border border-emerald-200">
                Active
              </span>
            </div>
          </div>

          {/* Headline */}
          <div className="md:col-span-2">
            <label className={labelClass}>Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => updateField('headline', e.target.value)}
              placeholder="e.g. Full-Stack Engineer · Django, React & TypeScript"
              maxLength={255}
              className={inputClass}
            />
          </div>

          {/* Location */}
          <div>
            <label className={`${labelClass} flex items-center gap-1.5`}>
              <MapPin size={12} className="text-[#737373]" /> Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="e.g. Mumbai, India"
              className={inputClass}
            />
          </div>

          {/* Company / College */}
          <div>
            <label className={`${labelClass} flex items-center gap-1.5`}>
              <Building2 size={12} className="text-[#737373]" /> Company / College
            </label>
            <input
              type="text"
              value={form.company_name}
              onChange={(e) => updateField('company_name', e.target.value)}
              placeholder="e.g. TechCorp or University name"
              className={inputClass}
            />
          </div>

          {/* Bio */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-semibold text-[#404040]">Bio</label>
              <span className="text-[11px] text-[#A3A3A3]">{form.bio.length}/400</span>
            </div>
            <textarea
              rows={3}
              maxLength={400}
              value={form.bio}
              onChange={(e) => updateField('bio', e.target.value)}
              placeholder="Tell recruiters what you build and what roles excite you..."
              className={`${inputClass} resize-none`}
            />
          </div>
        </div>

        <div className="flex justify-end pt-5 mt-5 border-t border-[#F0F2F5]">
          <button
            type="submit"
            disabled={savingProfile || usernameStatus.checking}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] hover:opacity-95 text-white text-[13.5px] font-semibold shadow-[0_4px_12px_-2px_rgba(23,23,23,0.28)] transition-all disabled:opacity-50"
          >
            <Save size={15} />
            {savingProfile ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>

      {/* 2. Connected Accounts & Links */}
      <form onSubmit={handleSaveLinks} className={cardClass}>
        <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-[#F0F2F5]">
          <div className={iconBadgeClass}>
            <Link2 size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#171717]">Connected Accounts & Social Links</h3>
            <p className="text-xs text-[#737373]">Attach your GitHub ID, LinkedIn, and portfolio website for recruiters.</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* GitHub */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-semibold text-[#404040] flex items-center gap-1.5">
                <GithubIcon /> GitHub Profile
              </label>
              {form.github_url && (
                <a
                  href={safeUrl(form.github_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-[#43A047] hover:underline flex items-center gap-1"
                >
                  <CheckCircle2 size={12} /> Connected <ExternalLink size={10} />
                </a>
              )}
            </div>
            <input
              type="text"
              value={form.github_url}
              onChange={(e) => updateField('github_url', e.target.value)}
              placeholder="https://github.com/your-username"
              className={inputClass}
            />
          </div>

          {/* LinkedIn */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-semibold text-[#404040] flex items-center gap-1.5">
                <LinkedinIcon /> LinkedIn Profile
              </label>
              {form.linkedin_url && (
                <a
                  href={safeUrl(form.linkedin_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-[#43A047] hover:underline flex items-center gap-1"
                >
                  Attached <ExternalLink size={10} />
                </a>
              )}
            </div>
            <input
              type="text"
              value={form.linkedin_url}
              onChange={(e) => updateField('linkedin_url', e.target.value)}
              placeholder="https://linkedin.com/in/your-username"
              className={inputClass}
            />
          </div>

          {/* Personal Website */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-semibold text-[#404040] flex items-center gap-1.5">
                <Globe size={14} /> Personal Website / Portfolio
              </label>
              {form.website_url && (
                <a
                  href={safeUrl(form.website_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-[#43A047] hover:underline flex items-center gap-1"
                >
                  Visit <ExternalLink size={10} />
                </a>
              )}
            </div>
            <input
              type="text"
              value={form.website_url}
              onChange={(e) => updateField('website_url', e.target.value)}
              placeholder="https://yourportfolio.dev"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end pt-5 mt-5 border-t border-[#F0F2F5]">
          <button
            type="submit"
            disabled={savingLinks}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] hover:opacity-95 text-white text-[13.5px] font-semibold shadow-[0_4px_12px_-2px_rgba(23,23,23,0.28)] transition-all disabled:opacity-50"
          >
            <Link2 size={15} />
            {savingLinks ? 'Saving...' : 'Save Connected Links'}
          </button>
        </div>
      </form>

      {/* 3. Appearance & Theme */}
      <div className={cardClass}>
        <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-[#F0F2F5]">
          <div className={iconBadgeClass}>
            {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
          </div>
          <div>
            <h3 className="text-base font-bold text-[#171717]">Appearance</h3>
            <p className="text-xs text-[#737373]">Switch the entire SkillProof interface between Light and Dark mode.</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 p-4 border border-[#E5E7EB] bg-[#FAFAFA] hover:bg-[#F5F5F5] rounded-xl transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#171717]">
              {isDarkMode ? <Moon size={16} /> : <Sun size={16} />}
            </div>
            <div>
              <h4 className="font-semibold text-[#171717] text-[13.5px]">
                {isDarkMode ? 'Dark Mode' : 'Light Mode'}
              </h4>
              <p className="text-[12px] text-[#737373] mt-0.5">
                {isDarkMode
                  ? 'Deep charcoal obsidian theme active across all pages.'
                  : 'Clean minimal Material 3 light theme active across all pages.'}
              </p>
            </div>
          </div>
          <PremiumToggle checked={isDarkMode} onChange={handleToggleDarkMode} />
        </div>
      </div>

      {/* 3b. Sound, Ringtone & Focus Music */}
      <AudioSettingsCard cardClass={cardClass} iconBadgeClass={iconBadgeClass} />

      {/* 4. Account Preferences */}
      <div className={cardClass}>
        <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-[#F0F2F5]">
          <div className={iconBadgeClass}>
            <Bell size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#171717]">Account Preferences</h3>
            <p className="text-xs text-[#737373]">Control notifications, recruiter visibility, and privacy.</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            {
              key: 'emailNotifications' as const,
              title: 'Email Notifications',
              desc: 'Receive updates about job matches, invites, and messages.',
            },
            {
              key: 'profileVisibility' as const,
              title: 'Profile Visibility',
              desc: 'Make your verified profile discoverable by recruiters.',
            },
            {
              key: 'showStreak' as const,
              title: 'Show Activity Streak',
              desc: 'Display your assessment consistency streak on your profile.',
            },
            {
              key: 'weeklyDigest' as const,
              title: 'Weekly Job Digest',
              desc: 'Get a weekly summary of new high-fit verified job openings.',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 p-4 border border-[#E5E7EB] bg-[#FAFAFA] hover:bg-[#F5F5F5] rounded-xl transition-colors"
            >
              <div>
                <h4 className="font-semibold text-[#171717] text-[13.5px]">{item.title}</h4>
                <p className="text-[12px] text-[#737373] mt-0.5">{item.desc}</p>
              </div>
              <PremiumToggle
                checked={Boolean(prefs[item.key])}
                onChange={() => togglePref(item.key, item.title)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Security & Session */}
      <div className={cardClass}>
        <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-[#F0F2F5]">
          <div className={iconBadgeClass}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#171717]">Security & Session</h3>
            <p className="text-xs text-[#737373]">Manage your active session and sign-in status.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB]">
          <div>
            <p className="text-[13.5px] font-semibold text-[#171717]">Signed in as {user?.email}</p>
            <p className="text-[12px] text-[#737373] mt-0.5">
              {joinedDate ? `Member since ${joinedDate} · ` : ''}
              Protected with JWT & token blacklisting on logout.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
              toast.success('Logged out successfully');
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-red-50 border border-[#E5E7EB] hover:border-red-200 text-[#E53935] text-[13px] font-semibold transition-colors shrink-0"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </div>

      {/* 5. Danger Zone — Delete Account */}
      <DeleteAccountCard
        userEmail={user?.email || ''}
        hasPassword={(user as any)?.has_password}
        onDeleted={() => {
          stopAmbientMusic();
          logout();
          navigate('/');
        }}
      />
    </div>
  );
}

function DeleteAccountCard({
  userEmail,
  onDeleted,
}: {
  userEmail: string;
  hasPassword?: boolean;
  onDeleted: () => void;
}) {
  const COOLDOWN_KEY = `sp_del_otp_until:${userEmail}`;
  const SENT_KEY = `sp_del_otp_sent:${userEmail}`;

  const getRemainingSeconds = () => {
    try {
      const raw = localStorage.getItem(COOLDOWN_KEY);
      if (!raw) return 0;
      return Math.max(0, Math.ceil((Number(raw) - Date.now()) / 1000));
    } catch {
      return 0;
    }
  };

  const getInitialOtpSent = () => {
    try {
      const raw = localStorage.getItem(SENT_KEY);
      if (!raw) return false;
      // Keep OTP input visible for 10 minutes (matching backend TTL)
      return Date.now() - Number(raw) < 10 * 60 * 1000;
    } catch {
      return false;
    }
  };

  const [open, setOpen] = useState(false);
  const [otpSent, setOtpSent] = useState<boolean>(getInitialOtpSent);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [cooldown, setCooldown] = useState<number>(getRemainingSeconds);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCooldown = (seconds = 60) => {
    const until = Date.now() + seconds * 1000;
    try {
      localStorage.setItem(COOLDOWN_KEY, String(until));
    } catch {
      // ignore storage errors
    }
    setCooldown(seconds);
  };

  const markOtpSent = () => {
    try {
      localStorage.setItem(SENT_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    setOtpSent(true);
  };

  // Sync live countdown every second even after refresh / modal reopen
  useEffect(() => {
    setCooldown(getRemainingSeconds());
    const t = setInterval(() => {
      const left = getRemainingSeconds();
      setCooldown(left);
      if (left === 0) {
        try {
          localStorage.removeItem(COOLDOWN_KEY);
        } catch {
          // ignore
        }
      }
    }, 1000);
    return () => clearInterval(t);
  }, [COOLDOWN_KEY]);

  const canSubmit =
    otpSent &&
    otp.replace(/\D/g, '').length === 6 &&
    confirmation.trim().toUpperCase() === 'DELETE';

  const resetModal = () => {
    setOpen(false);
    setSendingOtp(false);
    setError(null);
  };

  const handleSendOtp = async () => {
    setSendingOtp(true);
    setError(null);
    try {
      const res = await api.post('/auth/delete-account/send-otp/');
      markOtpSent();
      startCooldown(60);
      if (res.data?.debug_otp) {
        setDevOtpHint(res.data.debug_otp);
        toast('SMTP not linked yet — dev OTP shown inside modal.', { icon: 'ℹ️' });
      } else {
        setDevOtpHint(null);
        toast.success(`6-digit OTP sent to ${userEmail}`);
      }
    } catch (err: any) {
      const statusCode = err.response?.status;
      if (statusCode === 429) {
        markOtpSent();
        if (getRemainingSeconds() === 0) startCooldown(60);
      }
      setError(err.response?.data?.error || 'Could not send OTP. Please check your email settings.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setDeleting(true);
    setError(null);
    try {
      await api.delete('/auth/delete-account/', {
        data: {
          confirmation: confirmation.trim().toUpperCase(),
          otp: otp.replace(/\D/g, ''),
        },
      });
      try {
        localStorage.removeItem(COOLDOWN_KEY);
        localStorage.removeItem(SENT_KEY);
      } catch {
        // ignore
      }
      toast.success('Account permanently deleted.');
      resetModal();
      onDeleted();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not delete account. Please check your OTP and try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-red-200 rounded-2xl p-6 sm:p-7 shadow-[0_4px_16px_-6px_rgba(229,57,53,0.1)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-[#E53935] flex items-center justify-center shrink-0">
              <Trash2 size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#171717]">Danger Zone — Delete Account</h3>
              <p className="text-xs text-[#737373] mt-0.5 max-w-lg leading-relaxed">
                Permanently delete your SkillProof account along with your profile, uploaded resume,
                assessment attempts, badges, and messages. Verified via email OTP.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E53935] hover:bg-red-700 text-white text-[13px] font-semibold transition-colors shrink-0 cursor-pointer"
          >
            <Trash2 size={15} />
            Delete Account
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <form
            onSubmit={handleDelete}
            className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 text-[#E53935] flex items-center justify-center shrink-0">
                  <Trash2 size={16} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#171717]">Delete your account?</h4>
                  <p className="text-xs text-[#737373]">We&apos;ll send a 6-digit OTP to verify it&apos;s you.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetModal}
                className="p-1.5 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Step 1: Send OTP */}
            <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#737373]">Registered Email</p>
                <p className="text-[13px] font-semibold text-[#171717] truncate">{userEmail}</p>
              </div>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || cooldown > 0}
                className="px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#262626] text-white text-xs font-semibold transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
              >
                {sendingOtp
                  ? 'Sending...'
                  : cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : otpSent
                  ? 'Resend OTP'
                  : 'Send OTP'}
              </button>
            </div>

            {devOtpHint && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
                <strong>Local Dev Mode:</strong> SMTP email abhi linked nahi hai. Test karne ke liye
                OTP: <span className="font-mono font-bold text-amber-950">{devOtpHint}</span>
              </div>
            )}

            {/* Step 2: Enter OTP & DELETE */}
            {otpSent && (
              <div className="space-y-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#404040] mb-1.5">
                    Enter 6-digit OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    autoComplete="one-time-code"
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] focus:border-[#E53935] focus:bg-white rounded-xl px-3.5 py-2.5 text-center text-lg font-mono tracking-[0.4em] text-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#404040] mb-1.5">
                    Type <span className="font-mono font-bold text-[#E53935]">DELETE</span> to confirm
                  </label>
                  <input
                    type="text"
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                    placeholder="DELETE"
                    autoComplete="off"
                    className="w-full bg-[#FAFAFA] border border-[#E5E7EB] focus:border-[#E53935] focus:bg-white rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#171717] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={resetModal}
                disabled={deleting}
                className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-semibold text-[#404040] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit || deleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E53935] hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
              >
                <Trash2 size={14} />
                {deleting ? 'Deleting...' : 'Permanently Delete'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

function AudioSettingsCard({ cardClass, iconBadgeClass }: { cardClass: string; iconBadgeClass: string }) {
  const [audio, setAudio] = useState<AudioPrefs>(() => loadAudioPrefs());

  const updateAudio = (patch: Partial<AudioPrefs>) => {
    const next = { ...audio, ...patch };
    setAudio(next);
    saveAudioPrefs(next);
    return next;
  };

  const handleToggleMusic = () => {
    const next = updateAudio({ musicEnabled: !audio.musicEnabled });
    if (next.musicEnabled) {
      startAmbientMusic(next.volume);
      toast.success('Ambient focus music started');
    } else {
      stopAmbientMusic();
      toast('Focus music paused', { icon: '🔇' });
    }
  };

  const handleSelectRingtone = (id: RingtoneId) => {
    const next = updateAudio({ ringtone: id });
    if (next.soundEnabled) {
      playRingtone(id, next.volume);
    }
  };

  const handleVolumeChange = (val: number) => {
    updateAudio({ volume: val });
    setAmbientVolume(val);
  };

  return (
    <div className={cardClass}>
      <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-[#F0F2F5]">
        <div className={iconBadgeClass}>
          <Music size={18} />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#171717]">Ringtone & Focus Music</h3>
          <p className="text-xs text-[#737373]">Choose your notification ringtone and optional calming background music.</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 p-4 border border-[#E5E7EB] bg-[#FAFAFA] rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#171717]">
              <Volume2 size={16} />
            </div>
            <div>
              <h4 className="font-semibold text-[#171717] text-[13.5px]">Notification Ringtones</h4>
              <p className="text-[12px] text-[#737373]">Play a soft sound for new messages, invites, and test results.</p>
            </div>
          </div>
          <PremiumToggle
            checked={audio.soundEnabled}
            onChange={() => updateAudio({ soundEnabled: !audio.soundEnabled })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {RINGTONE_OPTIONS.map((opt) => {
            const active = audio.ringtone === opt.id;
            return (
              <div
                key={opt.id}
                onClick={() => handleSelectRingtone(opt.id)}
                className={`cursor-pointer p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                  active
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-[#FAFAFA] text-[#171717] border-[#E5E7EB] hover:bg-[#F3F4F6]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold truncate">{opt.label}</div>
                  <div className={`text-[11px] truncate ${active ? 'text-neutral-300' : 'text-[#737373]'}`}>
                    {opt.desc}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playRingtone(opt.id, audio.volume);
                  }}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    active ? 'bg-white/15 hover:bg-white/25 text-white' : 'bg-white border border-[#E5E7EB] text-[#171717] hover:bg-[#E5E7EB]'
                  }`}
                  title={`Preview ${opt.label}`}
                >
                  <Play size={13} className="fill-current" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 p-4 border border-[#E5E7EB] bg-[#FAFAFA] rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#171717]">
              <Music size={16} />
            </div>
            <div>
              <h4 className="font-semibold text-[#171717] text-[13.5px]">Ambient Focus Music</h4>
              <p className="text-[12px] text-[#737373]">Gentle distraction-free chord pad while browsing or practicing.</p>
            </div>
          </div>
          <PremiumToggle checked={audio.musicEnabled} onChange={handleToggleMusic} />
        </div>

        <div className="px-4 py-3 border border-[#E5E7EB] bg-[#FAFAFA] rounded-xl flex items-center gap-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525252] shrink-0">
            Volume
          </span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={audio.volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="flex-1 accent-[#171717] cursor-pointer"
          />
          <span className="font-mono text-xs font-bold text-[#171717] w-10 text-right">
            {Math.round(audio.volume * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
};
