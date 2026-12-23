import React, { useEffect, useState } from 'react'; // AI features enabled
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { BadgeIcon, type BadgeLevel } from '../components/BadgeIcon';
import { Loader } from '../components/Loader';
import { useAuthStore } from '../store/authStore';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { ScoreRing } from '../components/ScoreRing';
import { StatusPill } from '../components/StatusPill';
import { ResumeUploader } from '../components/ResumeUploader';
import { getMyResume, getSuggestedTests, deleteResume, reparseResume, type Resume, type SuggestedTest } from '../services/resumeService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import toast from 'react-hot-toast';

import { ActivityStreakWidget, RecentJobMatchesWidget, UpcomingInterviewsWidget, PortfolioWidget } from '../components/dashboard/DashboardWidgets';
import { SkillInsights } from '../components/dashboard/SkillInsights';
import { SettingsPanel } from '../components/dashboard/SettingsPanel';
import { FeedWidget, NetworkDiscoveryWidget, FollowersWidget } from '../components/network/NetworkWidgets';
import { ProfileView } from '../components/profile/ProfileView';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { PremiumToggle } from '../components/PremiumToggle';
import { MessagesView } from './MessagesView';
import { SkeletonLoader } from '../components/SkeletonLoader';
import {
  LogOut,
  CheckCircle2,
  LayoutDashboard,
  Brain,
  Flame,
  Newspaper,
  Compass,
  MessageSquare,
  Briefcase,
  Calendar,
  Award,
  FileText,
  Shield,
  User as UserIcon,
  Settings as SettingsIcon,
  Mail,
} from 'lucide-react';
import { getCachedCandidateData, setCachedCandidateData } from '../utils/dashboardCache';
import { PracticeAssignmentModal } from '../components/PracticeAssignmentModal';


interface SkillTest {
  id: number;
  title: string;
  test_type: 'communication' | 'coding' | 'screen_task' | 'practical';
  difficulty: string;
  duration_minutes: number;
  category: { id: number; name: string };
}

interface SkillCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description: string;
}

interface Badge {
  id: number;
  skill_category: { id: number; name: string };
  badge_level: string;
  issued_at: string;
  overall_score?: number;
}

interface Attempt {
  id: number;
  status: string;
  score: { overall_score: number; ai_feedback_text: string } | null;
  test: { title: string; test_type: string };
  started_at: string;
  completed_at: string | null;
}

const CATEGORY_ICONS: Record<string, string> = {
  'file-json': '{ }',
  'message-circle': '💬',
  'database': '🗄️',
  'layout-template': '🎨',
};

const DIFFICULTY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  easy: { label: 'EASY', color: 'text-verification', bg: 'bg-verification/10' },
  medium: { label: 'MEDIUM', color: 'text-amber-600', bg: 'bg-amber-50' },
  hard: { label: 'HARD', color: 'text-seal', bg: 'bg-seal/10' },
};

export function CandidateDashboard() {

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  },
  exit: { opacity: 0, transition: { duration: 0.2 } }
};

const tabVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
};

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'Dashboard';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const currentParams = Object.fromEntries(searchParams.entries());
    if (activeTab !== 'Dashboard') {
      if (currentParams.tab !== activeTab) {
        setSearchParams({ ...currentParams, tab: activeTab }, { replace: true });
      }
    } else {
      if (currentParams.tab) {
        const { tab, ...rest } = currentParams;
        setSearchParams(rest, { replace: true });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  useEffect(() => {
    const urlTab = searchParams.get('tab') || 'Dashboard';
    if (urlTab.toLowerCase().includes('admin')) {
      navigate('/admin', { replace: true });
      return;
    }
    if (urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, activeTab, navigate]);

  const { user, logout } = useAuthStore();
  const cached = getCachedCandidateData(user?.id);

  useEffect(() => {
    if (user && user.role === 'recruiter') {
      navigate('/recruiter', { replace: true });
    }
  }, [user, navigate]);

  const [categories, setCategories] = useState<SkillCategory[]>(cached?.categories || []);
  const [testsByCategory, setTestsByCategory] = useState<Record<number, SkillTest[]>>(cached?.testsByCategory || {});
  const [badges, setBadges] = useState<Record<number, Badge>>(cached?.badges || {});
  const [allBadges, setAllBadges] = useState<Badge[]>(cached?.allBadges || []);
  const [attempts, setAttempts] = useState<Attempt[]>(cached?.attempts || []);
  const [followersCount, setFollowersCount] = useState(cached?.followersCount || 0);
  const [latestFollowerCompany, setLatestFollowerCompany] = useState(cached?.latestFollowerCompany || '');
  const [invites, setInvites] = useState<any[]>(cached?.invites || []);
  const [showInvites, setShowInvites] = useState(false);
  const [analytics, setAnalytics] = useState<any>(cached?.analytics || null);
  const [articles, setArticles] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>(cached?.jobs || []);
  
  // Resume specific state
  const [resume, setResume] = useState<Resume | null>(cached?.resume || null);
  const [suggestedTests, setSuggestedTests] = useState<SuggestedTest[]>(cached?.suggestedTests || []);

  const [profile, setProfile] = useState<any>(cached?.profile || null);
  const [projects, setProjects] = useState<any[]>(cached?.projects || []);
  // Instant load if cache exists!
  const [loading, setLoading] = useState(!cached);
  const [isColdStarting, setIsColdStarting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);
  
  // Profile editing state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState({ full_name: '', company_name: '', bio: '', avatar_url: '' });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [selectedPracticeJob, setSelectedPracticeJob] = useState<any | null>(null);
  const [isPracticeModalOpen, setIsPracticeModalOpen] = useState(false);



  // Cold start timer for first-time visitors with no cache
  useEffect(() => {
    if (!loading) {
      setIsColdStarting(false);
      return;
    }
    const timer = setTimeout(() => {
      setIsColdStarting(true);
    }, 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    let isMounted = true;
    async function fetchData() {
      setIsSyncing(true);
      try {
        // Fetch ALL endpoints in a single parallel batch (no serial waiting!)
        const [
          catsRes,
          testsRes,
          badgesRes,
          attemptsRes,
          followersRes,
          invitesRes,
          analyticsRes,
          jobsRes,
          profileRes,
          projectsRes,
          myResumeRes
        ] = await Promise.all([
          api.get('/skills/categories/').catch(() => ({ data: [] })),
          api.get('/skills/tests/').catch(() => ({ data: [] })),
          api.get('/badges/my-badges/').catch(() => ({ data: [] })),
          api.get('/assessments/my-attempts/').catch(() => ({ data: { results: [] } })),
          api.get('/network/my-followers/').catch(() => ({ data: { count: 0, results: [] } })),
          api.get('/jobs/interviews/my-interviews/').catch(() => ({ data: { results: [] } })),
          api.get('/assessments/analytics/').catch(() => ({ data: null })),
          api.get('/jobs/').catch(() => ({ data: { results: [] } })),
          api.get('/auth/me/').catch(() => ({ data: null })),
          api.get('/portfolio/projects/').catch(() => ({ data: { results: [] } })),
          getMyResume().catch(() => null)
        ]);

        if (!isMounted) return;

        const cats: SkillCategory[] = Array.isArray(catsRes.data) ? catsRes.data : catsRes.data?.results || [];
        setCategories(cats);

        const tests: SkillTest[] = Array.isArray(testsRes.data) ? testsRes.data : testsRes.data?.results || [];
        const grouped: Record<number, SkillTest[]> = {};
        tests.forEach((t: SkillTest) => {
          const catId = t.category?.id;
          if (catId) {
            if (!grouped[catId]) grouped[catId] = [];
            grouped[catId].push(t);
          }
        });
        setTestsByCategory(grouped);

        const badgeList = Array.isArray(badgesRes.data) ? badgesRes.data : badgesRes.data?.results || [];
        setAllBadges(badgeList);
        const badgeMap: Record<number, Badge> = {};
        badgeList.forEach((b: Badge) => {
          if (b.skill_category?.id) {
            badgeMap[b.skill_category.id] = b;
          }
        });
        setBadges(badgeMap);

        const attemptsData: Attempt[] = Array.isArray(attemptsRes.data) ? attemptsRes.data : attemptsRes.data?.results || [];
        setAttempts(attemptsData);

        const followersData = followersRes.data;
        const count = followersData?.count || 0;
        setFollowersCount(count);
        let latestCompany = '';
        if (followersData?.results && followersData.results.length > 0) {
          latestCompany = followersData.results[0].recruiter_detail?.company_name || '';
          setLatestFollowerCompany(latestCompany);
        }

        const invitesData = Array.isArray(invitesRes.data) ? invitesRes.data : invitesRes.data?.results || [];
        setInvites(invitesData);

        const analyticsData = analyticsRes.data;
        setAnalytics(analyticsData);

        const jobsList = Array.isArray(jobsRes.data) ? jobsRes.data : jobsRes.data?.results || [];
        setJobs(jobsList);
        
        if (profileRes.data) setProfile(profileRes.data);
        const projectsList = Array.isArray(projectsRes.data) ? projectsRes.data : projectsRes.data?.results || [];
        setProjects(projectsList);

        if (myResumeRes) {
          setResume(myResumeRes);
          if (myResumeRes.parsing_status === 'completed') {
            getSuggestedTests().then(sTests => {
              if (isMounted) {
                setSuggestedTests(sTests);
                setCachedCandidateData(user?.id, {
                  categories: cats,
                  testsByCategory: grouped,
                  badges: badgeMap,
                  allBadges: badgeList,
                  attempts: attemptsData,
                  followersCount: count,
                  latestFollowerCompany: latestCompany,
                  invites: invitesData,
                  analytics: analyticsData,
                  jobs: jobsList,
                  profile: profileRes.data,
                  projects: projectsList,
                  resume: myResumeRes,
                  suggestedTests: sTests
                });
              }
            }).catch(console.error);
          }
        }

        // Cache the fresh snapshot for instant 0ms loads in future
        setCachedCandidateData(user?.id, {
          categories: cats,
          testsByCategory: grouped,
          badges: badgeMap,
          allBadges: badgeList,
          attempts: attemptsData,
          followersCount: count,
          latestFollowerCompany: latestCompany,
          invites: invitesData,
          analytics: analyticsData,
          jobs: jobsList,
          profile: profileRes.data,
          projects: projectsList,
          resume: myResumeRes,
        });

      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
          setIsSyncing(false);
          setIsColdStarting(false);
        }
      }
    }
    fetchData();
    return () => { isMounted = false; };
  }, [user?.id]);

  // Poll for unread messages
  useEffect(() => {
    if (!user) return;
    
    const fetchUnreadCount = async () => {
      try {
        const res = await api.get('/messages/conversations/');
        const conversations = res.data || [];
        const unread = conversations.reduce((sum: number, conv: any) => sum + (conv.unread_count || 0), 0);
        setTotalUnreadMessages(unread);
      } catch (err) {
        console.error('Failed to fetch unread messages:', err);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 15000); // Check every 15 seconds
    
    return () => clearInterval(interval);
  }, [user]);

  // Polling for processing resume
  useEffect(() => {
    let interval: number | undefined;
    if (resume && (resume.parsing_status === 'pending' || resume.parsing_status === 'processing')) {
      interval = window.setInterval(async () => {
        try {
          const updated = await getMyResume();
          setResume(updated);
          if (updated && updated.parsing_status === 'completed') {
            const suggested = await getSuggestedTests();
            setSuggestedTests(suggested);
            clearInterval(interval);
          } else if (updated && updated.parsing_status === 'failed') {
            clearInterval(interval);
          }
        } catch (e) {
          clearInterval(interval);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [resume?.parsing_status]);

  const handleEditProfileClick = () => {
    setEditProfileData({
      full_name: profile?.full_name || (user?.email ? user.email.split('@')[0] : ''),
      company_name: profile?.company_name || '',
      bio: profile?.bio || '',
      avatar_url: profile?.avatar_url || ''
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async () => {
    try {
      setIsSavingProfile(true);
      const res = await api.patch('/auth/me/', editProfileData);
      setProfile(res.data);
      setIsEditingProfile(false);
    } catch (err) {
      console.error('Failed to update profile', err);
      toast.error('Failed to save profile. Please try again.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleResumeUploadSuccess = async () => {
    try {
      const res = await getMyResume();
      setResume(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartTest = async (testId: number) => {
    try {
      const response = await api.post(`/assessments/start/`, { test_id: testId });
      navigate(`/test/${response.data.attempt_id}`);
    } catch (err) {
      console.error('Failed to start test:', err);
    }
  };

  const [jobFilter, setJobFilter] = useState<'all' | 'eligible' | 'test_required' | 'applied'>('all');
  const [applyingJobId, setApplyingJobId] = useState<number | null>(null);

  const handleApplyJob = async (jobId: number) => {
    try {
      setApplyingJobId(jobId);
      toast.loading('Submitting application with your verified score...', { id: `apply-${jobId}` });
      await api.post(`/jobs/${jobId}/apply/`);
      toast.success('🎉 Application submitted with your verified skill score!', { id: `apply-${jobId}` });
      const res = await api.get('/jobs/');
      const updated = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setJobs(updated);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to submit application', { id: `apply-${jobId}` });
    } finally {
      setApplyingJobId(null);
    }
  };

  const [isReparsing, setIsReparsing] = useState(false);

  const handleReparseResume = async () => {
    try {
      setIsReparsing(true);
      toast.loading('Analyzing resume competencies with AI...', { id: 'reparse' });
      const updated = await reparseResume();
      setResume(updated);
      if (updated && updated.parsing_status === 'completed') {
        toast.success('Resume analyzed successfully!', { id: 'reparse' });
        const tests = await getSuggestedTests();
        setSuggestedTests(tests);
      } else if (updated && updated.parsing_status === 'processing') {
        toast.loading('AI engine is processing your resume...', { id: 'reparse' });
      } else {
        toast.error('AI analysis encountered an issue. You can re-upload or try again.', { id: 'reparse' });
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to analyze resume.', { id: 'reparse' });
    } finally {
      setIsReparsing(false);
    }
  };

  const handleDeleteResume = async () => {
    try {
      if (window.confirm("Are you sure you want to delete your resume and matched tests?")) {
        await deleteResume();
        setResume(null);
        setSuggestedTests([]);
        toast.success('Resume record removed');
      }
    } catch (err) {
      console.error('Failed to delete resume:', err);
      toast.error('Failed to delete resume');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-[#F5F5F5] text-[#171717] relative">
        <div className="absolute inset-0 hidden opacity-100 pointer-events-none" />

        {/* Sidebar with actual user info from auth state */}
        <div className="w-72 bg-white border-r border-[#E5E7EB] hidden md:flex flex-col h-full shrink-0 relative z-20 ">
          <div className="p-8 pb-6 flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center  ">
               <span className="font-sans tracking-tight text-[#171717] font-bold text-sm">S</span>
             </div>
             <h3 className="font-sans tracking-tight text-2xl font-bold text-[#171717] tracking-tight">SkillProof</h3>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-6 scrollbar-hide">
            {['OVERVIEW', 'NETWORK', 'CAREER'].map((group) => (
              <div key={group} className="space-y-2">
                <div className="h-3 w-16 bg-[#F0F2F5] rounded px-2" />
                <div className="h-9 w-full bg-white rounded-xl border border-[#E5E7EB]" />
                <div className="h-9 w-full bg-white rounded-xl border border-[#E5E7EB]" />
              </div>
            ))}
          </div>
          {/* User Profile */}
          <div className="p-3.5 mx-4 mb-6 rounded-2xl bg-white border border-[#E5E7EB] flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-primary to-emerald-400 p-[1.5px] shrink-0">
               <div className="w-full h-full bg-[#F5F5F5] rounded-full flex items-center justify-center text-[#171717] font-sans tracking-tight font-bold text-lg">
                 {user?.email?.charAt(0).toUpperCase() || 'U'}
               </div>
            </div>
            <div className="truncate">
              <div className="text-sm font-bold text-[#171717] truncate">{user?.email ? user.email.split('@')[0] : 'User'}</div>
              <div className="text-[9.5px] font-mono font-bold text-[#737373] uppercase tracking-widest">Candidate</div>
            </div>
          </div>
        </div>

        {/* Main Content Skeleton Area */}
        <div className="flex-1 p-8 lg:p-12 space-y-6 overflow-y-auto relative z-10">
          {/* Cold start wake up indicator */}
          {isColdStarting ? (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 text-amber-200 "
            >
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                </span>
                <div>
                  <div className="text-xs font-bold text-amber-300 font-mono tracking-wide">CONNECTING TO SECURE CLOUD SERVER</div>
                  <div className="text-[11px] text-amber-200/70 font-sans mt-0.5">Render free instance is waking up (~15-20s on first load). Loading your verified dashboard...</div>
                </div>
              </div>
              <div className="hidden sm:block text-[10px] font-mono uppercase tracking-widest text-amber-400/80 px-2.5 py-1 rounded bg-amber-500/20 border border-amber-500/30">
                Waking Up
              </div>
            </motion.div>
          ) : (
            <div className="w-1/3 mb-6"><SkeletonLoader type="text" /></div>
          )}

          {/* Cards skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonLoader type="card" />
            <SkeletonLoader type="card" />
            <SkeletonLoader type="card" />
          </div>
          <div className="mt-8 h-72"><SkeletonLoader type="card" /></div>
        </div>
      </div>
    );
  }

  const completedTests = attempts.filter(a => a.status === 'completed').length;
  const avgScore = attempts.filter(a => a.score).reduce((sum, a) => sum + (a.score?.overall_score || 0), 0) / (attempts.filter(a => a.score).length || 1);
  const totalCategories = categories.length || 4;
  
  let narrative = allBadges.length === totalCategories 
    ? "All core skills verified — your profile is complete."
    : `You've verified ${allBadges.length} of ${totalCategories} core skills — continue your assessments to complete your profile.`;
    
  if (followersCount > 0) {
    if (latestFollowerCompany) {
      narrative = `${latestFollowerCompany} is following your profile — ${allBadges.length === totalCategories ? 'keep your skills sharp to stay on top.' : 'complete more assessments to stand out further.'}`;
    } else {
      narrative = `${followersCount} recruiter${followersCount === 1 ? '' : 's'} ${followersCount === 1 ? 'is' : 'are'} following your profile — ${allBadges.length === totalCategories ? 'keep your skills sharp to stay on top.' : 'complete more assessments to stand out further.'}`;
    }
  }

  const sidebarItems = [
    {
      category: 'OVERVIEW',
      items: [
        { id: 'Dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'Skill Insights', icon: Brain, label: 'Skill Insights' },
        { id: 'Activity', icon: Flame, label: 'Activity' },
      ]
    },
    {
      category: 'NETWORK',
      items: [
        { id: 'Feed', icon: Newspaper, label: 'Feed' },
        { id: 'Explore Network', icon: Compass, label: 'Explore Network' },
        { id: 'Messages', icon: MessageSquare, label: 'Messages', badge: totalUnreadMessages },
      ]
    },
    {
      category: 'CAREER',
      items: [
        { id: 'Jobs', icon: Briefcase, label: 'Jobs' },
        { id: 'Interviews', icon: Calendar, label: 'Interviews' },
      ]
    },
    {
      category: 'CREDENTIALS',
      items: [
        { id: 'Certificates', icon: Award, label: 'Assessments & Badges' },
        { id: 'Resume', icon: FileText, label: 'Resume' },
      ]
    },
    ...(Boolean(user && (['admin', 'superadmin', 'manager', 'auditor'].includes(user.role) || (user as any).is_staff || (user as any).is_superuser)) ? [{
      category: 'ADMINISTRATION',
      items: [
        { id: 'AdminSuite', icon: Shield, label: 'Operations & Admin Suite', path: '/admin' },
      ]
    }] : []),
    {
      category: 'ACCOUNT PAGES',
      items: [
        { id: 'Profile', icon: UserIcon, label: 'My Profile' },
        { id: 'Settings', icon: SettingsIcon, label: 'Settings' },
      ]
    }
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F5F5F5] text-[#171717]">
      <div className="absolute inset-0 hidden opacity-100 pointer-events-none"></div>
      
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 md:hidden "
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating Material Dashboard 3 Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 w-64 md:m-4 md:h-[calc(100vh-2rem)] md:rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_2px_12px_-2px_rgba(0,0,0,0.06)] flex flex-col h-full shrink-0`}>
        <div className="px-5 py-5 mb-1 border-b border-[#F0F2F5] flex justify-between items-center">
          <div className="flex items-center gap-2.5">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#262626] to-[#404040] flex items-center justify-center shadow-sm">
               <span className="font-sans text-white font-bold text-sm">S</span>
             </div>
             <h3 className="font-sans text-[17px] font-bold text-[#171717] tracking-tight">SkillProof</h3>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-[#525252] hover:text-[#171717] p-1.5 rounded-lg hover:bg-[#F5F5F5]">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-hide">
          {sidebarItems.map(group => (
            <div key={group.category}>
              <h4 className="font-sans text-[10.5px] text-[#737373] font-bold uppercase tracking-[0.08em] mb-2 px-3">{group.category}</h4>
              <ul className="space-y-1">
                {group.items.map(item => {
                  const isActive = activeTab === item.id;
                  const IconComponent = item.icon;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => {
                          if ((item as any).path) {
                            navigate((item as any).path);
                          } else {
                            setActiveTab(item.id);
                          }
                          setIsSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] transition-all duration-200 group ${
                          isActive
                            ? 'bg-gradient-to-tr from-[#171717] to-[#404040] text-white font-semibold shadow-[0_4px_12px_-2px_rgba(23,23,23,0.35)]'
                            : 'text-[#525252] hover:bg-[#F5F5F5] hover:text-[#171717] font-medium'
                        }`}
                      >
                        <IconComponent size={17} strokeWidth={isActive ? 2.2 : 1.8} className={isActive ? 'text-white' : 'text-[#737373] group-hover:text-[#171717]'} />
                        <span className="truncate">{item.label}</span>
                        {(item as any).badge !== undefined && (item as any).badge > 0 && (
                          <span className={`ml-auto min-w-[20px] h-5 px-1.5 text-[10px] font-bold rounded-full flex items-center justify-center ${
                            isActive ? 'bg-white text-[#171717]' : 'bg-[#E53935] text-white'
                          }`}>
                            {(item as any).badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        
        {/* User Profile Snippet */}
        <div className="p-3 mx-3 mb-3 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-between group hover:bg-[#F5F5F5] transition-colors">
          <div 
            className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0" 
            onClick={() => { setActiveTab('Profile'); setIsSidebarOpen(false); }}
            title="View Profile"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#262626] to-[#404040] flex items-center justify-center text-white font-semibold text-sm shrink-0 shadow-xs">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="truncate">
              <div className="text-[13px] font-semibold text-[#171717] truncate">{user?.email ? user.email.split('@')[0] : 'User'}</div>
              <div className="text-[10px] font-medium text-[#43A047] uppercase tracking-wider">
                {user?.role || 'Candidate'}
              </div>
            </div>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              logout();
              navigate('/');
              toast.success('Logged out successfully');
            }}
            className="text-[#737373] hover:text-[#E53935] hover:bg-red-50 p-1.5 rounded-lg transition-colors shrink-0 ml-1"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 h-full flex flex-col min-w-0 relative bg-transparent overflow-hidden">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-[#E5E7EB] bg-white z-30">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-gradient-to-tr from-brand-primary to-brand-secondary rounded-lg flex items-center justify-center">
               <span className="font-sans tracking-tight font-bold text-ink text-sm">S</span>
             </div>
             <h3 className="font-sans tracking-tight text-xl font-bold text-[#171717] tracking-tight">SkillProof</h3>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-[#404040] hover:text-[#171717] rounded-lg hover:bg-[#F0F2F5] transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto relative p-0 scrollbar-hide">
        
        {/* Material Dashboard 3 Top Breadcrumb Bar */}
        <div className="hidden md:flex items-center justify-between px-8 lg:px-10 pt-5 pb-2">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-[#737373]">Pages</span>
            <span className="text-[#A3A3A3]">/</span>
            <span className="text-[#171717] font-semibold">{activeTab}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('Messages')}
              className="relative w-9 h-9 bg-white hover:bg-[#FAFAFA] text-[#525252] hover:text-[#171717] rounded-lg border border-[#E5E7EB] shadow-xs flex items-center justify-center transition-colors"
              title="Messages"
            >
              <Mail size={16} />
              {totalUnreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-[#E53935] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {totalUnreadMessages}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('Profile')}
              className="w-9 h-9 bg-white hover:bg-[#FAFAFA] text-[#525252] hover:text-[#171717] rounded-lg border border-[#E5E7EB] shadow-xs flex items-center justify-center transition-colors"
              title="My Profile"
            >
              <UserIcon size={16} />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
        {/* Dashboard Tab */}
        {activeTab === 'Dashboard' && (
          <motion.div key="dashboard" variants={tabVariants} initial="hidden" animate="show" exit="exit">
            {!resume ? (
              <div className="flex-1 h-full overflow-y-auto px-6 md:px-8 lg:px-10 py-6 pb-12 relative scrollbar-hide">
                <div className="max-w-6xl mx-auto flex flex-col gap-6">
                  <div>
                    <h1 className="text-3xl font-bold text-[#171717] tracking-tight">
                      Dashboard
                    </h1>
                    <p className="text-sm text-[#737373] mt-1">
                      Welcome back, <span className="font-semibold text-[#171717]">{user?.email ? user.email.split('@')[0] : 'Candidate'}</span>. Here is your verification summary.
                    </p>
                  </div>

                  {/* Material Dashboard 3 — 4-KPI Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Tests Completed', value: completedTests, sub: `${attempts.length} total attempts`, icon: Brain },
                      { label: 'Average Score', value: attempts.some(a => a.score) ? `${Math.round(avgScore)}%` : '--', sub: 'Verified performance', icon: Award },
                      { label: 'Badges Earned', value: allBadges.length, sub: `of ${totalCategories} core skills`, icon: Shield },
                      { label: 'Job Matches', value: jobs.length, sub: 'Open opportunities', icon: Briefcase },
                    ].map((stat, i) => {
                      const StatIcon = stat.icon;
                      return (
                        <div key={i} className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-[0_6px_18px_-4px_rgba(0,0,0,0.08)] transition-all">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[12px] font-medium text-[#737373]">{stat.label}</p>
                              <div className="text-2xl font-bold text-[#171717] mt-1 tracking-tight">{stat.value}</div>
                            </div>
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center shadow-[0_4px_12px_-2px_rgba(23,23,23,0.3)] shrink-0">
                              <StatIcon size={18} strokeWidth={2} />
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t border-[#F0F2F5]">
                            <p className="text-[11.5px] text-[#737373]"><span className="font-semibold text-[#43A047]">Live</span> · {stat.sub}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 auto-rows-[180px] flex-1">
                    
                    {/* Bento Box 1: Activity Streak */}
                    <div className="col-span-1 row-span-1">
                      <ActivityStreakWidget attempts={attempts} />
                    </div>

                    {/* Bento Box 2: Job Matches */}
                    <div className="col-span-1 row-span-1">
                      <RecentJobMatchesWidget jobs={jobs} />
                    </div>

                    {/* Bento Box 3: Interviews Panel */}
                    <div className="col-span-1 row-span-2 lg:row-span-3">
                      <UpcomingInterviewsWidget invites={invites} />
                    </div>

                    {/* Main CTA Bento Box (Center) */}
                    <div className="col-span-1 lg:col-span-2 row-span-2 relative">
                      
                      <div className="w-full h-full bg-white border border-[#E5E7EB] rounded-2xl p-10 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center text-center relative overflow-hidden z-10 group transition-all duration-300 hover:border-[#D4D4D8]">
                        
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(23,23,23,0.3)] mb-6 cursor-pointer group-hover:scale-105 transition-transform" onClick={() => setActiveTab('Resume')}>
                          <FileText size={28} strokeWidth={1.8} />
                        </div>
                        
                        <h2 className="text-2xl font-bold text-[#171717] mb-2 tracking-tight">Upload Your Resume to Get Started</h2>
                        
                        <p className="text-sm text-[#737373] mb-7 max-w-md mx-auto leading-relaxed">
                          Upload your PDF or DOCX resume to unlock AI skill mapping, personalized assessments, and high-fit job matches.
                        </p>
                        
                        <button 
                          onClick={() => setActiveTab('Resume')}
                          className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 hover:text-[#171717] transition-colors flex items-center gap-2 group/btn"
                        >
                          <span className="border-b border-emerald-400/30 group-hover/btn:border-[#E5E7EB]0 pb-1">Start New Profile</span>
                          <span className="text-lg leading-none mt-[-2px] group-hover/btn:translate-x-1 transition-transform">&rsaquo;</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            ) : (
              <>
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative overflow-hidden bg-[#F5F5F5] text-[#171717] mb-8 rounded-b-3xl  mx-4 mt-0"
                >
                  {/* Abstract Background pattern */}
                  <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, #ffffff 40px, #ffffff 41px), repeating-linear-gradient(90deg, transparent, transparent 40px, #ffffff 40px, #ffffff 41px)`,
                  }} />
                  <div className="absolute -top-40 -right-40 w-96 h-96 hidden opacity-20 blur-3xl rounded-full" />
                  
                  <div className="relative max-w-5xl mx-auto px-8 py-12">
                    <div className="flex flex-col md:flex-row items-start justify-between gap-6">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h1 className="text-sm font-mono tracking-[0.3em] text-[#737373] uppercase">Candidate Dossier &mdash; {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric'})}</h1>
                          {isSyncing && (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-400 tracking-wider">
                              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
                              SYNCING
                            </span>
                          )}
                        </div>
                        <h2 className="text-4xl md:text-5xl font-sans tracking-tight font-bold text-[#171717] mb-4">Welcome back</h2>
                        <p className="max-w-xl text-[#404040] font-sans tracking-tight leading-relaxed text-sm">
                          Complete AI-proctored assessments to build a cryptographically verified profile. 
                          Your credentials will serve as immutable proof of your skills to recruiters worldwide.
                        </p>
                      </div>
                      
                      {/* High Level Stats */}
                      <div className="flex gap-8 shrink-0 bg-white p-6 rounded-2xl  border border-[#E5E7EB]">
                        <div className="text-center">
                          <div className="font-sans tracking-tight text-3xl text-verification"><AnimatedCounter target={followersCount} /></div>
                          <div className="font-mono text-[9px] text-[#737373] uppercase tracking-[0.2em] mt-2">Followers</div>
                        </div>
                        <div className="w-px bg-[#F0F2F5]" />
                        <div className="text-center">
                          <div className="font-sans tracking-tight text-3xl text-[#171717]"><AnimatedCounter target={Math.round(avgScore)} /></div>
                          <div className="font-mono text-[9px] text-[#737373] uppercase tracking-[0.2em] mt-2">Verification Score</div>
                        </div>
                        <div className="w-px bg-[#F0F2F5]" />
                        <div className="text-center">
                          <div className="font-sans tracking-tight text-3xl text-[#171717]"><AnimatedCounter target={allBadges.length} /></div>
                          <div className="font-mono text-[9px] text-[#737373] uppercase tracking-[0.2em] mt-2">Badges Earned</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Progress Narrative */}
                    <div className="mt-8 border-t border-[#E5E7EB] pt-4">
                      <p className="font-mono text-[11px] text-verification uppercase tracking-widest flex items-center gap-2">
                        <span className="text-sm">{followersCount > 0 ? '👀' : '✦'}</span> {narrative}
                      </p>
                    </div>
                  </div>
                </motion.div>
                
                {allBadges.length === 0 && (
                  <div className="max-w-5xl mx-auto px-8 mb-6">
                    <div className="bg-white border border-[#E5E7EB] rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#171717]">Resume Analyzed</h3>
                          <p className="text-xs text-[#525252] mt-0.5">
                            Take your first verified assessment to unlock badges and start ranking.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab('Certificates')}
                        className="shrink-0 bg-[#171717] hover:bg-[#262626] text-white font-mono text-[11px] font-semibold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors"
                      >
                        Start Assessment →
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="max-w-5xl mx-auto px-8 pb-16 space-y-8">
                  <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
                    <div className="col-span-1 md:col-span-2 lg:col-span-1"><ActivityStreakWidget attempts={attempts} /></div>
                    <div className="col-span-1 md:col-span-2 lg:col-span-1"><RecentJobMatchesWidget jobs={jobs} /></div>
                    <div className="col-span-1 md:col-span-2 lg:col-span-1"><UpcomingInterviewsWidget invites={invites} /></div>
                  </motion.div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    {/* Core Competencies Card */}
                    <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-sans tracking-tight font-bold text-[#171717] text-base">Core Competencies</h3>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">Skill Breakdown</p>
                        </div>
                        <span className="font-mono text-[10px] text-[#737373] bg-[#F5F5F5] border border-[#E5E7EB] px-2.5 py-1 rounded-full">
                          {analytics?.radar?.length || 0} skills
                        </span>
                      </div>
                      <div className="h-[260px]">
                        {analytics?.radar && analytics.radar.length >= 3 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={analytics.radar} margin={{ top: 16, right: 24, bottom: 16, left: 24 }}>
                              <PolarGrid stroke="#E5E7EB" />
                              <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fill: '#525252', fontSize: 11, fontFamily: 'monospace' }}
                              />
                              <PolarRadiusAxis
                                domain={[0, 100]}
                                tick={{ fill: '#9CA3AF', fontSize: 9 }}
                                axisLine={false}
                              />
                              <Radar name="Score" dataKey="score" stroke="#16a34a" strokeWidth={2} fill="#16a34a" fillOpacity={0.18} />
                              <RechartsTooltip
                                contentStyle={{
                                  backgroundColor: '#FFFFFF',
                                  border: '1px solid #E5E7EB',
                                  borderRadius: '10px',
                                  color: '#171717',
                                  fontSize: '12px',
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                }}
                                itemStyle={{ color: '#16a34a', fontWeight: 'bold' }}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        ) : analytics?.radar && analytics.radar.length > 0 ? (
                          <div className="h-full flex flex-col justify-center space-y-4">
                            {analytics.radar.map((item: any, idx: number) => {
                              const label = item.subject || item.category || `Skill ${idx + 1}`;
                              const val = Number(item.score ?? 0);
                              return (
                                <div key={idx} className="space-y-1.5">
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-[#171717]">{label}</span>
                                    <span className="font-mono font-bold text-emerald-700">{val} / 100</span>
                                  </div>
                                  <div className="h-2.5 w-full rounded-full bg-[#F3F4F6] overflow-hidden">
                                    <div
                                      className="h-full rounded-full transition-all duration-700"
                                      style={{
                                        width: `${Math.max(val, 3)}%`,
                                        backgroundColor: val >= 60 ? '#16a34a' : val >= 30 ? '#d97706' : '#e11d48',
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                            <p className="font-mono text-[10px] text-[#737373] pt-2">
                              Complete {Math.max(0, 3 - analytics.radar.length)} more skill test(s) to unlock the full radar chart.
                            </p>
                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center border border-dashed border-[#E5E7EB] rounded-xl bg-[#FAFAFA] p-6">
                            <p className="text-sm font-semibold text-[#171717]">No verified skills yet</p>
                            <p className="text-xs text-[#737373] mt-1">Complete an assessment to visualize your competencies.</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Performance Trend Card */}
                    <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm flex flex-col">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-sans tracking-tight font-bold text-[#171717] text-base">Performance Trend</h3>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">Score History</p>
                        </div>
                        <span className="font-mono text-[10px] text-[#737373] bg-[#F5F5F5] border border-[#E5E7EB] px-2.5 py-1 rounded-full">
                          {analytics?.total_tests || 0} completed
                        </span>
                      </div>
                      <div className="h-[260px]">
                        {analytics?.trends && analytics.trends.length > 0 ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={analytics.trends} margin={{ top: 12, right: 16, bottom: 8, left: -12 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                              <XAxis
                                dataKey="date"
                                stroke="#737373"
                                fontSize={10}
                                fontFamily="monospace"
                                tickLine={false}
                                axisLine={{ stroke: '#E5E7EB' }}
                              />
                              <YAxis
                                stroke="#737373"
                                fontSize={10}
                                fontFamily="monospace"
                                tickLine={false}
                                axisLine={false}
                                domain={[0, 100]}
                              />
                              <RechartsTooltip
                                contentStyle={{
                                  backgroundColor: '#FFFFFF',
                                  border: '1px solid #E5E7EB',
                                  borderRadius: '10px',
                                  color: '#171717',
                                  fontSize: '12px',
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                }}
                                itemStyle={{ color: '#16a34a', fontWeight: 'bold' }}
                              />
                              <Line
                                type="monotone"
                                dataKey="score"
                                stroke="#16a34a"
                                strokeWidth={2.5}
                                dot={{ r: 5, fill: '#16a34a', stroke: '#FFFFFF', strokeWidth: 2 }}
                                activeDot={{ r: 7, fill: '#16a34a', stroke: '#DCFCE7', strokeWidth: 4 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center border border-dashed border-[#E5E7EB] rounded-xl bg-[#FAFAFA] p-6">
                            <p className="text-sm font-semibold text-[#171717]">No trend data yet</p>
                            <p className="text-xs text-[#737373] mt-1">Your score progression appears here after completed tests.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* Activity Tab */}
        {activeTab === 'Activity' && (
          <motion.div key="activity" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-8 py-10 space-y-8">
            <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717] tracking-tight drop-shadow-md">Activity</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="col-span-1">
                <ActivityStreakWidget attempts={attempts} />
              </div>
              <div className="col-span-1 lg:col-span-2">
                <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 h-full group">
                  <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/20 rounded-full blur-3xl group-hover:bg-white/30 transition-colors duration-500 pointer-events-none" />
                  <h3 className="font-sans tracking-tight text-lg font-bold text-[#171717] mb-1">Recent Assessments</h3>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#737373] mb-6">Your test history</p>
                  
                  <div className="space-y-4 relative z-10">
                    {attempts.length > 0 ? attempts.map((attempt, i) => (
                      <div key={i} className="flex justify-between items-center p-4 bg-white rounded-2xl border border-[#E5E7EB] hover:bg-[#F0F2F5] transition-colors">
                        <div>
                          <h4 className="font-sans tracking-tight font-bold text-[#171717] text-sm tracking-tight">{attempt.test?.title || 'Assessment'}</h4>
                          <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#737373] mt-1">
                            {new Date(attempt.started_at).toLocaleDateString()} • {attempt.status}
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          {attempt.score ? (
                            <div className="font-sans tracking-tight text-xl font-bold text-emerald-400 drop-shadow-sm">{attempt.score.overall_score}%</div>
                          ) : (
                            <div className="font-mono text-[9px] uppercase tracking-widest text-gold font-bold border border-gold/30 bg-gold/10 px-3 py-1.5 rounded-full">Pending</div>
                          )}
                        </div>
                      </div>
                    )) : (
                      <div className="flex-1 flex flex-col justify-center items-center py-12 bg-white rounded-2xl border border-dashed border-[#D4D4D8] h-full">
                        <span className="text-3xl mb-3 opacity-50">📝</span>
                        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#737373]">No assessments taken yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Skill Insights Tab */}
        {activeTab === 'Skill Insights' && (
          <motion.div key="skill-insights" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-8 py-10 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717] tracking-tight drop-shadow-md">Skill Insights</h2>
                <p className="font-mono text-[9px] text-[#737373] font-bold uppercase tracking-[0.25em] mt-1">AI-Powered Gap Analysis & Learning Roadmap</p>
              </div>
            </div>
            <ErrorBoundary>
              <SkillInsights onStartTest={handleStartTest} />
            </ErrorBoundary>
          </motion.div>
        )}

        {/* Feed Tab */}
        {activeTab === 'Feed' && (
          <motion.div key="feed" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-8 py-10 space-y-8">
            <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717]">Network Feed</h2>
            <FeedWidget />
          </motion.div>
        )}

        {/* Explore Network Tab */}
        {activeTab === 'Explore Network' && (
          <motion.div key="explore" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-8 py-10">
            <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717]">Explore Network</h2>
            <NetworkDiscoveryWidget />
          </motion.div>
        )}

        {/* Messages Tab */}
        {activeTab === 'Messages' && (
          <motion.div key="messages" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-6xl mx-auto px-4 sm:px-8 py-6 h-full">
            <MessagesView />
          </motion.div>
        )}

        {/* Jobs Tab */}
        {activeTab === 'Jobs' && (() => {
          const eligibleCount = jobs.filter(j => j.candidate_eligibility?.is_eligible).length;
          const testRequiredCount = jobs.filter(j => j.candidate_eligibility?.status === 'test_required' || j.candidate_eligibility?.status === 'score_too_low').length;
          const appliedCount = jobs.filter(j => j.candidate_eligibility?.has_applied).length;

          const filteredJobs = jobs.filter(j => {
            if (jobFilter === 'eligible') return j.candidate_eligibility?.is_eligible;
            if (jobFilter === 'test_required') return j.candidate_eligibility?.status === 'test_required' || j.candidate_eligibility?.status === 'score_too_low';
            if (jobFilter === 'applied') return j.candidate_eligibility?.has_applied;
            return true;
          });

          return (
            <motion.div key="jobs" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-6 lg:px-8 py-10 space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-emerald-400 font-bold mb-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Algorithmic Talent-Role Matching
                  </div>
                  <h2 className="font-sans tracking-tight text-3xl font-bold text-[#171717] tracking-tight">Score-Qualified Job Matches</h2>
                  <p className="font-sans tracking-tight text-sm text-[#737373] mt-1 max-w-xl">
                    Roles unlock automatically when your verified test scores meet company requirements. Apply directly with your score proof.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setActiveTab('Resume')}
                    className="px-4 py-2 bg-[#F0F2F5] hover:bg-[#E5E7EB] text-[#171717] font-mono text-[11px] font-bold uppercase tracking-widest rounded-xl border border-[#E5E7EB] transition-all flex items-center gap-2"
                  >
                    <span>📄</span> Match from Resume
                  </button>
                </div>
              </div>

              {/* Clean Minimal Material 3 Metric Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)]">
                  <span className="text-[12px] font-medium text-[#737373] block">Active Listings</span>
                  <span className="font-sans text-2xl font-bold text-[#171717] mt-1 block">{jobs.length}</span>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)]">
                  <span className="text-[12px] font-medium text-[#737373] block">Eligible to Apply</span>
                  <span className="font-sans text-2xl font-bold text-[#43A047] mt-1 block">{eligibleCount}</span>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)]">
                  <span className="text-[12px] font-medium text-[#737373] block">Assessment Needed</span>
                  <span className="font-sans text-2xl font-bold text-[#171717] mt-1 block">{testRequiredCount}</span>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)]">
                  <span className="text-[12px] font-medium text-[#737373] block">Applied</span>
                  <span className="font-sans text-2xl font-bold text-[#171717] mt-1 block">{appliedCount}</span>
                </div>
              </div>

              {/* Clean Minimal Filter Tabs */}
              <div className="inline-flex flex-wrap gap-1.5 p-1.5 bg-white border border-[#E5E7EB] rounded-xl shadow-xs">
                <button
                  onClick={() => setJobFilter('all')}
                  className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-all ${
                    jobFilter === 'all'
                      ? 'bg-[#171717] text-white shadow-xs'
                      : 'text-[#525252] hover:text-[#171717] hover:bg-[#F5F5F5]'
                  }`}
                >
                  All Roles ({jobs.length})
                </button>
                <button
                  onClick={() => setJobFilter('eligible')}
                  className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-all flex items-center gap-1.5 ${
                    jobFilter === 'eligible'
                      ? 'bg-[#171717] text-white shadow-xs'
                      : 'text-[#525252] hover:text-[#171717] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#43A047]" />
                  Score Qualified ({eligibleCount})
                </button>
                <button
                  onClick={() => setJobFilter('test_required')}
                  className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-all flex items-center gap-1.5 ${
                    jobFilter === 'test_required'
                      ? 'bg-[#171717] text-white shadow-xs'
                      : 'text-[#525252] hover:text-[#171717] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A3A3A3]" />
                  Assessment Needed ({testRequiredCount})
                </button>
                {appliedCount > 0 && (
                  <button
                    onClick={() => setJobFilter('applied')}
                    className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium transition-all flex items-center gap-1.5 ${
                      jobFilter === 'applied'
                        ? 'bg-purple-600 text-[#171717] shadow-md'
                        : 'bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20'
                    }`}
                  >
                    <span>🟣</span> Applied ({appliedCount})
                  </button>
                )}
              </div>

              {/* Jobs List */}
              <div className="space-y-4">
                {filteredJobs.length > 0 ? (
                  filteredJobs.map((job) => {
                    const elig = job.candidate_eligibility;
                    const isEligible = elig?.is_eligible;
                    const hasApplied = elig?.has_applied;
                    const minScoreReq = job.min_score || 70;

                    return (
                      <div
                        key={job.id}
                        className={`border rounded-3xl p-6 sm:p-8 bg-white transition-all relative overflow-hidden group ${
                          isEligible
                            ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/5'
                            : 'border-[#E5E7EB] hover:border-[#D4D4D8]'
                        }`}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                          <div className="space-y-3 flex-1">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="font-mono text-xs font-bold text-[#737373] bg-[#F0F2F5] px-3 py-1 rounded-full border border-[#E5E7EB]">
                                {job.company_name}
                              </span>
                              {hasApplied ? (
                                <span className="font-mono text-[9px] uppercase tracking-widest px-2.5 py-1 bg-purple-500/15 text-purple-300 border border-purple-500/30 rounded-full font-bold">
                                  ✓ Application Sent
                                </span>
                              ) : isEligible ? (
                                <span className="font-mono text-[9px] uppercase tracking-widest px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full font-bold flex items-center gap-1">
                                  <span>✓</span> Score Qualified
                                </span>
                              ) : (
                                <span className="font-mono text-[9px] uppercase tracking-widest px-2.5 py-1 bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full font-bold">
                                  Assessment Needed
                                </span>
                              )}
                              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20 font-bold">
                                Min Score: {minScoreReq}%
                              </span>
                            </div>

                            <h3 className="font-sans text-2xl font-bold text-[#171717] group-hover:text-emerald-400 transition-colors">
                              {job.role_title}
                            </h3>

                            <div className="flex flex-wrap gap-2 text-xs font-mono text-[#737373]">
                              {job.location && (
                                <span className="bg-[#F0F2F5] border border-[#E5E7EB] px-2.5 py-1 rounded-lg text-[#404040]">
                                  📍 {job.location}
                                </span>
                              )}
                              {job.salary_range && (
                                <span className="bg-[#F0F2F5] border border-[#E5E7EB] px-2.5 py-1 rounded-lg text-[#404040]">
                                  💰 {job.salary_range}
                                </span>
                              )}
                            </div>

                            {/* Eligibility Banner */}
                            <div className={`p-4 rounded-2xl border ${
                              isEligible
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                                : elig?.status === 'score_too_low'
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                                : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                            }`}>
                              {isEligible ? (
                                <div className="flex items-center justify-between">
                                  <div>
                                    <div className="text-[10px] font-mono uppercase tracking-widest font-bold text-emerald-400">
                                      Competency Met ({elig?.candidate_score}% / {minScoreReq}% threshold)
                                    </div>
                                    <div className="text-xs text-[#262626] mt-0.5">
                                      You meet all requirements! Your verified score gives you top priority with the hiring manager.
                                    </div>
                                  </div>
                                  <span className="text-2xl">🎯</span>
                                </div>
                              ) : elig?.status === 'score_too_low' ? (
                                <div>
                                  <div className="text-[10px] font-mono uppercase tracking-widest font-bold text-rose-400">
                                    Score Below Minimum ({elig?.candidate_score}% &lt; {minScoreReq}%)
                                  </div>
                                  <div className="text-xs text-[#262626] mt-0.5">
                                    Retake the assessment to raise your score above {minScoreReq}% and unlock this position.
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <div className="text-[10px] font-mono uppercase tracking-widest font-bold text-amber-400">
                                    Skill Proof Required ({elig?.completed_tests_count || 0}/{elig?.total_required_tests || job.required_tests?.length || 1} Completed)
                                  </div>
                                  <div className="text-xs text-[#262626] mt-0.5">
                                    Complete {elig?.missing_tests?.[0]?.title || 'required assessment'} ({elig?.missing_tests?.[0]?.duration_minutes || 30} mins) to qualify.
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Required Tests Pills */}
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[10px] font-mono uppercase tracking-widest text-[#737373]">Required Assessments:</span>
                              <div className="flex flex-wrap gap-2">
                                {job.required_tests?.map((test: any) => {
                                  const completed = elig?.completed_tests?.find((c: any) => c.id === test.id);
                                  return (
                                    <span
                                      key={test.id}
                                      className={`px-3 py-1 font-mono text-[10px] uppercase tracking-wider rounded-xl border flex items-center gap-1.5 ${
                                        completed?.passed
                                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 font-bold'
                                          : 'bg-[#F0F2F5] text-[#737373] border-[#E5E7EB]'
                                      }`}
                                    >
                                      <span>{completed?.passed ? '✓' : '○'}</span>
                                      <span>{test.title}</span>
                                      {completed && <span className="text-emerald-400 font-bold">({completed.score}%)</span>}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* CTA Side */}
                          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 min-w-[210px] shrink-0 justify-center">
                            {hasApplied ? (
                              <button
                                disabled
                                className="w-full px-5 py-3.5 bg-purple-500/20 text-purple-300 font-mono text-xs uppercase tracking-widest rounded-xl font-bold border border-purple-500/30 cursor-default"
                              >
                                ✓ Applied ({elig?.candidate_score}%)
                              </button>
                            ) : isEligible ? (
                              <button
                                onClick={() => handleApplyJob(job.id)}
                                disabled={applyingJobId === job.id}
                                className="w-full px-5 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-[#171717] font-mono text-xs uppercase tracking-widest rounded-xl font-bold transition-all shadow-lg hover:shadow-emerald-500/20 disabled:opacity-50"
                              >
                                {applyingJobId === job.id ? 'Applying...' : `Apply (${elig?.candidate_score}%)`}
                              </button>
                            ) : elig?.missing_tests && elig.missing_tests.length > 0 ? (
                              <button
                                onClick={() => handleStartTest(elig.missing_tests[0].id)}
                                className="w-full px-5 py-3.5 bg-white hover:bg-emerald-400 hover:text-[#171717] text-[#171717] font-mono text-xs uppercase tracking-widest rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                              >
                                <span>⚡</span> Take Assessment
                              </button>
                            ) : (
                              <button
                                onClick={() => navigate(`/jobs/${job.id}`)}
                                className="w-full px-5 py-3.5 bg-[#F0F2F5] hover:bg-white/20 text-[#171717] font-mono text-xs uppercase tracking-widest rounded-xl font-bold transition-all border border-[#E5E7EB]"
                              >
                                View Role
                              </button>
                            )}

                            {/* Take Practice Assignment Option */}
                            <button
                              onClick={() => {
                                setSelectedPracticeJob(job);
                                setIsPracticeModalOpen(true);
                              }}
                              className="w-full px-4 py-2.5 bg-[#F0F2F5] hover:bg-emerald-500/10 hover:border-emerald-500/40 text-emerald-400 font-mono text-xs uppercase tracking-wider rounded-xl font-bold transition-all border border-[#E5E7EB] flex items-center justify-center gap-2 group shadow-sm hover:scale-[1.01]"
                            >
                              <span className="group-hover:scale-110 transition-transform">🎯</span> Take Practice Assignment
                            </button>

                            <button
                              onClick={() => navigate(`/jobs/${job.id}`)}
                              className="w-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#737373] hover:text-[#171717] transition-colors text-center"
                            >
                              Details & AI Prep &rarr;
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-20 flex flex-col items-center justify-center h-full border border-dashed border-[#D4D4D8] rounded-3xl bg-white">
                    <span className="text-4xl opacity-50 block mb-4">💼</span>
                    <h3 className="font-sans tracking-tight text-lg font-bold text-[#171717] mb-2">No Matching Roles Found</h3>
                    <p className="font-mono text-xs uppercase tracking-widest text-[#737373] max-w-sm">
                      {jobFilter === 'eligible' 
                        ? 'Complete assessments in the Certificates or Resume tab to unlock matching jobs!' 
                        : 'Check back soon for new postings from verified companies.'}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })()}

        {/* Interviews Tab */}
        {activeTab === 'Interviews' && (
          <motion.div key="interviews" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-8 py-10 space-y-8">
            <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717] tracking-tight">Upcoming Interviews</h2>
            <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 shadow-sm min-h-[400px]">
              {invites.length > 0 ? (
                <div className="space-y-4">
                  {invites.map((invite, i) => (
                    <div key={i} className="flex flex-col md:flex-row md:justify-between md:items-center border border-[#E5E7EB] rounded-2xl p-6 bg-white hover:border-brand-primary/50 transition-all gap-4 group">
                      <div className="flex gap-6 items-center">
                        <div className="w-16 h-16 rounded-xl bg-[#F0F2F5] text-[#171717] flex flex-col items-center justify-center leading-none border border-[#D4D4D8]">
                          <span className="font-mono text-[10px] uppercase tracking-widest opacity-70">
                            {new Date(invite.proposed_time).toLocaleDateString(undefined, { month: 'short' })}
                          </span>
                          <span className="font-sans tracking-tight font-bold text-xl mt-0.5">
                            {new Date(invite.proposed_time).getDate()}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-sans tracking-tight text-xl font-bold text-[#171717] group-hover:text-brand-primary transition-colors">{invite.recruiter_company || 'Tech Company'}</h3>
                          <p className="font-mono text-[10px] text-[#404040] uppercase tracking-widest mt-1 mb-1">{invite.job_role || 'Open Role'}</p>
                          <p className="font-mono text-[9px] text-[#737373] uppercase tracking-widest">
                            Time: {new Date(invite.proposed_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                          <div className="mt-2 inline-block px-3 py-1 rounded-lg font-mono text-[9px] uppercase tracking-widest font-bold border border-[#E5E7EB] bg-white">
                            Status: <span className={invite.status === 'accepted' ? 'text-brand-primary' : invite.status === 'declined' ? 'text-red-400' : 'text-gold'}>{invite.status}</span>
                          </div>
                        </div>
                      </div>
                      
                      {invite.status === 'proposed' && (
                        <div className="flex gap-3 md:flex-col md:w-32">
                          <button 
                            onClick={async () => {
                              try {
                                await api.post(`/jobs/interviews/${invite.id}/respond/`, { status: 'accepted' });
                                toast.success('Interview accepted!');
                                const res = await api.get('/jobs/interviews/my-interviews/');
                                setInvites(res.data.results || res.data);
                              } catch(e) { toast.error('Failed to accept'); }
                            }}
                            className="flex-1 bg-white text-[#171717] px-4 py-2.5 rounded-lg font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-brand-secondary transition-colors"
                          >
                            Accept
                          </button>
                          <button 
                             onClick={async () => {
                              try {
                                await api.post(`/jobs/interviews/${invite.id}/respond/`, { status: 'declined' });
                                toast.success('Interview declined.');
                                const res = await api.get('/jobs/interviews/my-interviews/');
                                setInvites(res.data.results || res.data);
                              } catch(e) { toast.error('Failed to decline'); }
                            }}
                            className="flex-1 border border-[#D4D4D8] text-[#404040] px-4 py-2.5 rounded-lg font-mono text-[10px] uppercase tracking-widest hover:text-[#171717] hover:border-white transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 flex flex-col items-center justify-center h-full border border-dashed border-[#D4D4D8] rounded-2xl bg-white">
                  <span className="text-4xl opacity-50 block mb-4">🗓️</span>
                  <h3 className="font-sans tracking-tight text-lg font-bold text-[#171717] mb-2">No Upcoming Interviews</h3>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#737373]">When a recruiter invites you, it will appear here.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Certificates Tab */}
        {activeTab === 'Certificates' && (
          <motion.div key="certificates" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-8 py-10 space-y-8">
            <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717] tracking-tight">Assessments & Badges</h2>
            <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 shadow-sm">
              <h2 className="font-mono text-[10px] text-brand-primary uppercase tracking-[0.3em] mb-6 font-bold">Badge Showcase</h2>
              
              {allBadges.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#D4D4D8]">
                  <span className="text-4xl mb-4 block opacity-50">🏅</span>
                  <h3 className="font-sans tracking-tight text-lg font-bold text-[#171717] mb-2">No badges earned yet</h3>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#737373]">Complete a core skill assessment below to earn your first verified credential.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {allBadges.map((badge) => (
                    <div key={badge.id} className="group relative bg-white rounded-3xl p-6 border border-[#E5E7EB] shadow-sm hover:shadow-xl hover:border-[#D4D4D8] transition-all duration-300">
                      <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative flex flex-col items-center text-center">
                        <div className="mb-4 transform group-hover:scale-110 transition-transform duration-500">
                          <BadgeIcon level={(badge.badge_level?.toLowerCase() || 'bronze') as BadgeLevel} size={120} />
                        </div>
                        <h4 className="font-sans tracking-tight font-bold text-[#171717] text-sm mb-1">{badge.skill_category?.name || 'General Skill'}</h4>
                        <div className="font-mono text-[9px] uppercase tracking-widest text-brand-primary mb-4 font-bold bg-[#F0F2F5] border border-brand-primary/20 px-3 py-1 rounded-full">
                          Verified
                        </div>
                        <div className="text-xs text-[#737373] font-mono uppercase tracking-widest mb-1">Score</div>
                        <div className="font-sans tracking-tight text-2xl font-bold text-[#171717] mb-3">{badge.overall_score || 0}/100</div>
                        <p className="text-[10px] font-mono text-[#737373] uppercase tracking-wider">
                          Earned {new Date(badge.issued_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 shadow-sm">
              <h2 className="font-mono text-[10px] text-brand-primary uppercase tracking-[0.3em] mb-4 font-bold">Core Competency Ledger</h2>
              {categories.map((category) => (
                <div key={category.id} className="mb-10 last:mb-0">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-2xl bg-[#F0F2F5] p-2 rounded-xl border border-[#D4D4D8] shadow-inner">
                      {CATEGORY_ICONS[category.name] || '⌨'}
                    </span>
                    <div>
                      <h3 className="font-sans tracking-tight text-xl font-bold text-[#171717] leading-none">{category.name}</h3>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-[#737373] mt-1">{category.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    {testsByCategory[category.id]?.map((test) => {
                      const passed = attempts.some(a => a.test?.title === test.title && a.status === 'completed' && a.score && a.score.overall_score >= 70);
                      return (
                        <button 
                          key={test.id} 
                          onClick={(e) => {
                            e.preventDefault();
                            if (!passed) handleStartTest(test.id);
                          }}
                          className={`flex w-full text-left flex-col sm:flex-row sm:items-center justify-between p-5 rounded-2xl border transition-all duration-300 group hover:-translate-y-0.5 ${
                          passed ? 'bg-[#F0F2F5] border-brand-primary/30 cursor-default' : 'bg-white border-[#E5E7EB] hover:bg-[#F0F2F5] hover:border-[#D4D4D8] cursor-pointer'
                        }`}>
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 rounded-xl bg-[#F0F2F5] text-[#171717] flex items-center justify-center font-bold text-lg shadow-sm border border-[#D4D4D8]">
                              {test.title[0]}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-sans tracking-tight font-bold text-[#171717] group-hover:text-brand-primary transition-colors text-lg">{test.title}</h4>
                                {passed && <span className="text-brand-primary" title="Verified">✓</span>}
                              </div>
                              <p className="font-mono text-[9px] text-[#737373] uppercase tracking-widest mt-1">
                                {test.duration_minutes} MIN • {test.difficulty}
                              </p>
                            </div>
                          </div>
                          
                          <div className="mt-4 sm:mt-0 flex items-center gap-4">
                            {passed ? (
                              <div className="flex items-center gap-2">
                                <span className="bg-white/20 text-brand-primary px-3 py-1.5 rounded-lg font-mono text-[9px] uppercase tracking-widest font-bold border border-brand-primary/30">Score: {attempts.find(a => a.test?.title === test.title && a.status === 'completed')?.score?.overall_score || 0}%</span>
                              </div>
                            ) : (
                              <span className="text-brand-primary font-mono text-[9px] uppercase tracking-widest font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-[#F0F2F5] px-4 py-2 rounded-lg border border-brand-primary/20">
                                Verify Now <span>→</span>
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Resume Tab */}
        {activeTab === 'Resume' && (
          <motion.div key="resume" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto px-6 lg:px-8 py-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-emerald-400 font-bold mb-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Neural Competency Engine
                </div>
                <h2 className="font-sans tracking-tight text-3xl font-bold text-[#171717] tracking-tight">Executive Resume Dossier</h2>
                <p className="font-sans tracking-tight text-sm text-[#737373] mt-1 max-w-xl">
                  Upload your CV to automatically benchmark your skills against verified proctored assessments.
                </p>
              </div>

              {resume && (
                <div className="flex flex-wrap items-center gap-3">
                  {resume.parsing_status === 'failed' && (
                    <button
                      onClick={handleReparseResume}
                      disabled={isReparsing}
                      className="px-4 py-2 bg-[#171717] hover:bg-[#262626] text-white font-mono text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all  flex items-center gap-2 disabled:opacity-50"
                    >
                      <span className={isReparsing ? 'animate-spin' : ''}>🔄</span>
                      {isReparsing ? 'Analyzing...' : 'Re-Analyze with AI'}
                    </button>
                  )}
                  {resume.file && (
                    <a
                      href={resume.file.startsWith('http') ? resume.file : `${api.defaults.baseURL?.replace('/api', '') || ''}${resume.file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#F0F2F5] hover:bg-white/15 text-[#171717] font-mono text-[11px] font-bold uppercase tracking-widest rounded-xl border border-[#E5E7EB] transition-colors flex items-center gap-2"
                    >
                      <span>👁️</span> Preview Document
                    </a>
                  )}
                  <button
                    onClick={handleDeleteResume}
                    className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-mono text-[11px] font-bold uppercase tracking-widest rounded-xl border border-rose-500/20 transition-colors flex items-center gap-2"
                  >
                    <span>🗑️</span> Remove
                  </button>
                </div>
              )}
            </div>

            <div id="tests-section" className="space-y-8">
              {!resume ? (
                <div className="bg-white  p-8 lg:p-12 rounded-3xl border border-[#E5E7EB] ">
                  <div className="max-w-2xl mx-auto">
                    <ResumeUploader 
                      onUploadSuccess={handleResumeUploadSuccess}
                      title="Upload Your Executive Resume"
                      subtitle="PDF OR DOCX • MAX 5MB • PROCESSED BY GROQ AI"
                      buttonText="SELECT RESUME FILE"
                    />
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center border-t border-[#E5E7EB] pt-6">
                      <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB]">
                        <div className="text-2xl mb-1">⚡</div>
                        <div className="font-sans tracking-tight font-bold text-sm text-[#171717]">Instant AI Extraction</div>
                        <div className="font-mono text-[9px] text-[#737373] uppercase mt-0.5">Top skills parsed in seconds</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB]">
                        <div className="text-2xl mb-1">🎯</div>
                        <div className="font-sans tracking-tight font-bold text-sm text-[#171717]">Assessment Mapping</div>
                        <div className="font-mono text-[9px] text-[#737373] uppercase mt-0.5">Tests matched to your stack</div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB]">
                        <div className="text-2xl mb-1">🛡️</div>
                        <div className="font-sans tracking-tight font-bold text-sm text-[#171717]">Verified Proof</div>
                        <div className="font-mono text-[9px] text-[#737373] uppercase mt-0.5">Showcase verified skill scores</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Resume Overview Card */}
                  <div className="bg-white  border border-[#E5E7EB] rounded-3xl p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                    
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-[#E5E7EB] relative z-10">
                      <div className="flex gap-4 items-center">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-brand-primary/20 border border-[#D4D4D8] flex items-center justify-center text-3xl shadow-lg">
                          📄
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="font-sans tracking-tight text-xl text-[#171717] font-bold leading-tight">Active Resume Record</h3>
                            <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border font-bold ${
                              resume.parsing_status === 'completed' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 ' :
                              resume.parsing_status === 'failed' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' : 
                              'bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse'
                            }`}>
                              {resume.parsing_status === 'completed' && <span>✓</span>}
                              {resume.parsing_status === 'processing' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />}
                              {resume.parsing_status === 'failed' && <span>⚠️</span>}
                              {resume.parsing_status === 'completed' ? 'AI Parsed & Verified' :
                               resume.parsing_status === 'processing' ? 'Analyzing Competencies...' :
                               'Analysis Interrupted'}
                            </span>
                          </div>
                          <p className="font-mono text-[10px] text-[#737373] uppercase tracking-widest mt-1">
                            Uploaded on {new Date(resume.uploaded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        {resume.file && (
                          <a
                            href={resume.file.startsWith('http') ? resume.file : `${api.defaults.baseURL?.replace('/api', '') || ''}${resume.file}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-[#F0F2F5] hover:bg-white/20 text-[#171717] font-mono text-xs font-bold uppercase tracking-wider rounded-xl border border-[#E5E7EB] transition-all flex items-center gap-2 shadow-sm hover:scale-[1.02]"
                          >
                            <span>👁️</span> Preview PDF
                          </a>
                        )}
                        <button
                          onClick={handleDeleteResume}
                          className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-mono text-xs font-bold uppercase tracking-wider rounded-xl border border-rose-500/20 transition-all flex items-center gap-2 hover:scale-[1.02]"
                        >
                          <span>🗑️</span> Remove
                        </button>
                      </div>
                    </div>

                    {/* Failed Recovery Banner */}
                    {resume.parsing_status === 'failed' && (
                      <div className="mt-6 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[#171717]">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div>
                            <h4 className="font-sans tracking-tight font-bold text-base text-amber-300 flex items-center gap-2">
                              <span>⚡</span> AI Skills Extraction Ready to Re-Run
                            </h4>
                            <p className="font-mono text-[11px] text-[#404040] mt-1 max-w-xl">
                              Our AI parser can extract skills from this file immediately, or you can drop in a clean updated copy below.
                            </p>
                          </div>
                          <button
                            onClick={handleReparseResume}
                            disabled={isReparsing}
                            className="shrink-0 px-6 py-2.5 bg-[#171717] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-lg hover:scale-105 disabled:opacity-50 flex items-center gap-2"
                          >
                            <span className={isReparsing ? 'animate-spin' : ''}>🔄</span>
                            {isReparsing ? 'Analyzing...' : 'Re-Analyze with AI'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Extracted Skills Section */}
                    {resume.parsing_status === 'completed' && resume.extracted_skills && (
                      <div className="mt-6 pt-6 border-t border-[#E5E7EB]">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-sans tracking-tight text-lg font-bold text-[#171717]">Extracted Technical Competencies</h4>
                            <p className="font-mono text-[10px] text-[#737373] uppercase tracking-widest mt-0.5">
                              {resume.extracted_skills.length} Hard Skills Identified by Neural AI
                            </p>
                          </div>
                          <span className="font-mono text-[10px] uppercase tracking-widest px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-bold">
                            Live Match Active
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {resume.extracted_skills.map((skill: string, i: number) => (
                            <button 
                              key={i} 
                              onClick={() => setActiveTab('Certificates')}
                              title={`Take assessment for ${skill}`}
                              className="font-mono text-xs font-bold tracking-wide px-3.5 py-1.5 bg-white hover:bg-[#F0F2F5] border border-[#E5E7EB] hover:border-[#171717] text-[#171717] rounded-xl shadow-xs transition-all flex items-center gap-2 group cursor-pointer"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#43A047]" />
                              {skill}
                            </button>
                          ))}
                        </div>

                        {/* Direct Next-Step Action Banner */}
                        <div className="mt-5 pt-5 border-t border-[#F0F2F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-[13px] text-[#525252]">
                            {suggestedTests.length > 0
                              ? `${suggestedTests.length} assessment${suggestedTests.length === 1 ? '' : 's'} matched your resume skills — start verifying to unlock badges & jobs.`
                              : 'Verify your extracted skills with official assessments to earn badges and unlock jobs.'}
                          </p>
                          <button
                            onClick={() => {
                              const el = document.getElementById('resume-suggested-tests');
                              if (el) {
                                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              } else {
                                setActiveTab('Certificates');
                              }
                            }}
                            className="shrink-0 px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] text-white text-[12.5px] font-semibold transition-colors shadow-xs"
                          >
                            Start Skill Test &rarr;
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Anchor for smooth scroll to recommended tests */}
                  <div id="resume-suggested-tests" />

                  {/* AI Suggested Assessments — Immediately after extracted skills */}
                  {suggestedTests.length > 0 && (
                    <div className="bg-white  border border-[#E5E7EB] rounded-3xl p-8 shadow-xl">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-400 font-bold mb-1">
                            Recommended Next Steps
                          </div>
                          <h3 className="font-sans tracking-tight text-2xl font-bold text-[#171717]">AI-Matched Skill Assessments</h3>
                        </div>
                        <span className="font-mono text-xs text-[#737373]">
                          {suggestedTests.length} Tests Ready
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {suggestedTests.map((st) => (
                          <div
                            key={st.id} 
                            onClick={(e) => {
                              e.preventDefault();
                              handleStartTest(st.id);
                            }}
                            className="text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#FAFAFA] hover:bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#171717] transition-all duration-200 group cursor-pointer shadow-xs hover:shadow-md overflow-hidden"
                          >
                            <div className="flex items-start gap-3.5 min-w-0 flex-1">
                              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#171717] to-[#404040] text-white flex items-center justify-center shrink-0 shadow-sm">
                                <Brain size={19} strokeWidth={2} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] uppercase tracking-wider text-[#43A047] font-semibold mb-0.5 flex flex-wrap items-center gap-2">
                                  <span>{st.category} · {st.difficulty || 'Medium'}</span>
                                  {st.is_completed && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#43A047] border border-emerald-200 font-semibold text-[10px]">
                                      Verified ({st.user_score}%)
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-semibold text-[#171717] text-[15px] leading-snug">
                                  {st.title}
                                </h4>
                                <div className="text-[12px] text-[#737373] mt-1 flex flex-wrap items-center gap-2">
                                  <span>{st.duration_minutes} mins</span>
                                  <span>·</span>
                                  {st.unlocked_jobs_count && st.unlocked_jobs_count > 0 ? (
                                    <span className="text-[#43A047] font-medium">
                                      Unlocks {st.unlocked_jobs_count} role{st.unlocked_jobs_count > 1 ? 's' : ''}
                                    </span>
                                  ) : (
                                    <span>Official Assessment</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span className="px-4 py-2 rounded-xl bg-[#171717] group-hover:bg-[#262626] text-white text-[12px] font-semibold transition-colors shadow-xs flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center">
                              {st.is_completed ? 'Retake' : 'Take Test'} <span>&rarr;</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Replace Resume Card */}
                  <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 hover:border-[#D4D4D8] transition-all">
                    <h4 className="font-sans tracking-tight text-lg font-bold text-[#171717] mb-2">Update or Replace Resume</h4>
                    <p className="font-mono text-[10px] text-[#737373] uppercase tracking-widest mb-6">
                      Upload an updated version to re-sync your profile and refresh skill matches
                    </p>
                    <ResumeUploader 
                      onUploadSuccess={handleResumeUploadSuccess}
                      title="Upload Replacement Resume"
                      subtitle="PDF OR DOCX • MAX 5MB"
                      buttonText="REPLACE CURRENT RESUME"
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Profile Tab */}
        {activeTab === 'Profile' && (profile || user) && (
          <motion.div key="profile" variants={tabVariants} initial="hidden" animate="show" exit="exit" className="max-w-5xl mx-auto pt-6">
            <ErrorBoundary>
              <ProfileView 
                profile={profile || user} 
                isOwnProfile={true} 
                onProfileUpdate={(updated) => setProfile(updated as any)}
                badges={badges}
                categories={categories}
                testsByCategory={testsByCategory}
                attempts={attempts}
              />
            </ErrorBoundary>
          </motion.div>
        )}

        {/* Settings Tab */}
        {activeTab === 'Settings' && (
          <motion.div key="settings" variants={tabVariants} initial="hidden" animate="show" exit="exit">
            <SettingsPanel />
          </motion.div>
        )}

        </AnimatePresence>
        </div>
      </div>

      {/* Practice Assignment Modal */}
      <PracticeAssignmentModal
        job={selectedPracticeJob}
        isOpen={isPracticeModalOpen}
        onClose={() => setIsPracticeModalOpen(false)}
        onStartOfficialTest={(testId) => {
          setIsPracticeModalOpen(false);
          handleStartTest(testId);
        }}
      />
    </div>
  );
}

