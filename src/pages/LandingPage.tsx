import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  ShieldCheck,
  FileText,
  Eye,
  Briefcase,
  Sparkles,
  ChevronDown,
  Terminal,
  Award,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { InteractiveHero } from '../components/landing/InteractiveHero';

const FEATURES = [
  {
    icon: FileText,
    title: 'Resume-Matched Tests',
    desc: 'Upload your resume to extract skills and unlock targeted, non-repeating medium-to-hard assessments.',
  },
  {
    icon: Terminal,
    title: 'Live Code Sandbox',
    desc: 'Run code against real test cases before submitting. Deterministic pass rates drive your correctness score.',
  },
  {
    icon: Eye,
    title: 'Client-Side Integrity Monitor',
    desc: 'Camera eye/face checks (MediaPipe), fullscreen lock, and screen sharing run privately inside your browser.',
  },
  {
    icon: ShieldCheck,
    title: 'HMAC-Signed Certificates',
    desc: 'Every earned badge carries a verifiable ID and HMAC-SHA256 signature recruiters can validate in one click.',
  },
  {
    icon: Briefcase,
    title: 'Skill-First Job Matching',
    desc: 'Unlock recruiter roles automatically as you pass verified assessments and showcase real proof.',
  },
  {
    icon: Sparkles,
    title: 'AI Feedback & Insights',
    desc: 'Get structured code quality feedback, skill gap breakdowns, and a personalized learning roadmap.',
  },
];

const FAQS = [
  {
    q: 'How are coding assessments scored?',
    a: 'Your correctness score comes directly from automated test-case pass rates executed in an external sandbox. AI only adds code quality insights and structured feedback.',
  },
  {
    q: 'Is my webcam video recorded or uploaded?',
    a: 'No. Face and eye-gaze checks run locally in your browser using Google MediaPipe Face Landmarker. Video is never uploaded or stored on our servers.',
  },
  {
    q: 'Can recruiters verify my certificates?',
    a: 'Yes. Every badge has a unique Verification ID and HMAC-SHA256 signature. Share your /verify/<id> link so anyone can verify authenticity and printable PDF status.',
  },
  {
    q: 'Do I get the same question if I retake a test?',
    a: 'No. Each new attempt selects a different unseen problem from our dynamic medium-to-hard question bank matched to your resume skills.',
  },
];

const TRACKS = [
  {
    title: 'Python & Django',
    level: 'Medium–Hard',
    duration: '30 min',
    topics: ['Algorithms', 'Data Structures', 'ORM & APIs'],
    mode: 'Live Sandbox',
  },
  {
    title: 'JavaScript & React',
    level: 'Medium–Hard',
    duration: '30–45 min',
    topics: ['Sliding Window', 'Recursion', 'Hooks & State'],
    mode: 'Live Sandbox',
  },
  {
    title: 'Data Science & ML',
    level: 'Medium',
    duration: '20–30 min',
    topics: ['Pandas', 'Feature Eng.', 'Scikit-learn'],
    mode: 'Resume Matched',
  },
  {
    title: 'C / C++ Core',
    level: 'Medium',
    duration: '30 min',
    topics: ['Arrays & Memory', 'Logic', 'Complexity'],
    mode: 'Live Sandbox',
  },
  {
    title: 'SQL & Databases',
    level: 'Medium',
    duration: '30 min',
    topics: ['Joins', 'Filtering', 'Aggregations'],
    mode: 'Query Challenge',
  },
  {
    title: 'Communication',
    level: 'All Levels',
    duration: '10–15 min',
    topics: ['Clarity', 'Confidence', 'Structure'],
    mode: 'Audio Review',
  },
];

const COMPARISON = [
  { label: 'Skill claims', resume: 'Self-reported text', skillproof: 'Verified live assessment scores' },
  { label: 'Code proof', resume: 'Static links only', skillproof: 'Sandbox-executed test pass rates' },
  { label: 'Recruiter trust', resume: 'Manual screening', skillproof: 'HMAC-signed badge & verify link' },
  { label: 'Retake integrity', resume: 'No history', skillproof: 'Dynamic non-repeating questions' },
  { label: 'Project showcase', resume: 'Plain bullet points', skillproof: 'Screenshots, live links & certs' },
];

const SCORING_TABS = {
  coding: {
    label: 'Coding Track',
    formula: '70% Test Pass Rate · 20% Code Quality · 10% Debugging',
    items: [
      { name: 'Automated Test Correctness', weight: 70, note: 'Computed strictly from sandbox test-case pass rate.' },
      { name: 'Code Quality & Structure', weight: 20, note: 'AI-reviewed readability, edge cases, and cleanliness.' },
      { name: 'Debugging & Process', weight: 10, note: 'Iteration discipline and submission completeness.' },
    ],
  },
  communication: {
    label: 'Communication Track',
    formula: 'Clarity · Confidence · Answer Structure',
    items: [
      { name: 'Clarity & Articulation', weight: 40, note: 'Measured from transcript coherence and filler rate.' },
      { name: 'Confidence & Pacing', weight: 30, note: 'Based on real audio duration and words-per-minute.' },
      { name: 'Technical Structure', weight: 30, note: 'How clearly trade-offs and reasoning are explained.' },
    ],
  },
};

function CredentialPreviewCard() {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const score = 92;
  const offset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-md mx-auto"
    >
      <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-7 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.18)]">
        <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#F0F0F0]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified Badge
          </div>
          <span className="font-mono text-[10px] text-[#737373]">ID · SP-998234</span>
        </div>

        <div className="py-6 flex items-center gap-5">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r={radius} fill="none" stroke="#F0F0F0" strokeWidth="6" />
              <motion.circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#16A34A"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1.1, delay: 0.25, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-[#171717] leading-none">{score}</span>
              <span className="font-mono text-[9px] text-[#737373]">/ 100</span>
            </div>
          </div>

          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-0.5">
              Platinum Level
            </div>
            <h3 className="text-xl font-bold text-[#171717] tracking-tight truncate">
              Python Engineering
            </h3>
            <p className="text-xs text-[#525252] mt-1">
              4 / 4 sandbox test cases passed
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-[#F0F0F0]">
          {[
            { label: 'Correctness', value: 100 },
            { label: 'Code Quality', value: 88 },
            { label: 'Debugging', value: 84 },
          ].map((metric) => (
            <div key={metric.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[#525252] font-medium">{metric.label}</span>
                <span className="font-mono font-bold text-[#171717]">{metric.value}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metric.value}%` }}
                  transition={{ duration: 0.9, delay: 0.35, ease: 'easeOut' }}
                  className="h-full rounded-full bg-[#171717]"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-[#F0F0F0] flex items-center justify-between text-[11px] font-mono text-[#737373]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            HMAC-SHA256 Signed
          </span>
          <span>Sample Preview</span>
        </div>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scoringTab, setScoringTab] = useState<'coding' | 'communication'>('coding');
  const activeScoring = SCORING_TABS[scoringTab];

  useEffect(() => {
    if (isAuthenticated) {
      navigate(user?.role === 'recruiter' ? '/recruiter' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="flex-1 bg-[#FAFAFA] text-[#171717] font-sans">
      {/* Interactive Character Hero (includes the single clean top navbar) */}
      <InteractiveHero />

      {/* Credential Preview Strip */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-20 border-t border-[#EAEAEA] scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB] text-xs font-medium text-[#404040] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Live sandbox assessments · Signed credentials
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#171717]">
              Prove your skills.
              <br />
              <span className="text-[#737373]">Don’t just list them.</span>
            </h2>

            <p className="text-base text-[#525252] leading-relaxed max-w-xl">
              Upload your resume, solve dynamic coding challenges in a live sandbox, and earn
              HMAC-signed certificates recruiters can actually verify.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#171717] hover:bg-[#262626] text-white text-sm font-semibold transition-colors shadow-sm"
              >
                Start for free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/verify"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#F3F4F6] border border-[#E5E7EB] text-[#171717] text-sm font-semibold transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Verify a certificate
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-mono text-[#737373]">
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#525252]" />
                Python · JS · C/C++
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#525252]" />
                Printable PDF Badges
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Google & GitHub Sign-In
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <CredentialPreviewCard />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <motion.section
        id="how-it-works"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="border-y border-[#EAEAEA] bg-white py-20 scroll-mt-24"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="max-w-xl mb-12">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
              How it works
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171717]">
              Three steps from resume to verified proof
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Upload your resume',
                desc: 'We extract your real technical stack and match you with relevant coding and communication assessments.',
              },
              {
                step: '02',
                title: 'Solve in a live sandbox',
                desc: 'Write, run, and test solutions against real test cases with fullscreen, camera, and screen monitoring.',
              },
              {
                step: '03',
                title: 'Earn signed credentials',
                desc: 'Scores of 60+ unlock HMAC-signed badges you can share on LinkedIn, your portfolio, or with recruiters.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] hover:border-[#D4D4D4] transition-colors"
              >
                <span className="font-mono text-xs font-bold text-[#737373]">{item.step}</span>
                <h3 className="text-lg font-bold text-[#171717] mt-3 mb-2">{item.title}</h3>
                <p className="text-sm text-[#525252] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Features Bento Grid */}
      <motion.section
        id="features"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="py-20 max-w-6xl mx-auto px-5 sm:px-6 scroll-mt-24"
      >
        <div className="max-w-xl mb-12">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
            Platform features
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-[#171717]">
            Built for real engineering signal
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-white border border-[#E5E7EB] hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F5F5F5] border border-[#E5E7EB] text-[#171717] flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#171717] mb-1.5">{title}</h3>
              <p className="text-sm text-[#525252] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Assessment Tracks */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="py-20 bg-white border-y border-[#EAEAEA]"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
                Assessment tracks
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#171717]">
                Real challenges across modern engineering stacks
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:text-emerald-700 transition-colors shrink-0"
            >
              Explore all tracks
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRACKS.map((track) => (
              <div
                key={track.title}
                className="p-6 rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] hover:border-[#171717]/30 transition-colors flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-[#525252]">
                    {track.mode}
                  </span>
                  <span className="font-mono text-[10px] text-[#737373]">{track.duration}</span>
                </div>
                <h3 className="text-lg font-bold text-[#171717] mb-1">{track.title}</h3>
                <p className="text-xs font-mono text-emerald-700 font-semibold mb-4">{track.level}</p>
                <div className="flex flex-wrap gap-1.5 mt-auto">
                  {track.topics.map((topic) => (
                    <span
                      key={topic}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-[#EAEAEA] text-[#404040]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Transparent Scoring Breakdown */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="py-20 max-w-6xl mx-auto px-5 sm:px-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700">
              Transparent scoring
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171717]">
              Deterministic first. AI feedback second.
            </h2>
            <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
              We never let an LLM invent your correctness score. Coding grades are anchored to
              real automated test-case pass rates, and total integrity deductions are strictly
              capped at <strong>30 points</strong>.
            </p>
            <div className="inline-flex p-1 rounded-xl bg-[#EFEFEF] border border-[#E5E7EB] mt-2">
              {(['coding', 'communication'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setScoringTab(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    scoringTab === tab
                      ? 'bg-white text-[#171717] shadow-xs'
                      : 'text-[#737373] hover:text-[#171717]'
                  }`}
                >
                  {SCORING_TABS[tab].label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="pb-4 border-b border-[#F0F0F0] flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-sm text-[#171717]">{activeScoring.label} Formula</span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 font-bold">
                {activeScoring.formula}
              </span>
            </div>

            {activeScoring.items.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#171717]">{item.name}</span>
                  <span className="font-mono text-sm font-bold text-[#171717]">{item.weight}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                    style={{ width: `${item.weight}%` }}
                  />
                </div>
                <p className="text-xs text-[#737373]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Comparison Table: Resume vs SkillProof */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="py-20 bg-white border-y border-[#EAEAEA]"
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
              Why SkillProof
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171717]">
              Traditional Resume vs. Verified Profile
            </h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-[#E5E7EB] font-mono text-[11px] uppercase tracking-wider text-[#525252]">
                  <th className="py-3.5 px-5">Area</th>
                  <th className="py-3.5 px-5">Traditional Resume</th>
                  <th className="py-3.5 px-5 text-emerald-700">SkillProof Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0] text-sm">
                {COMPARISON.map((row) => (
                  <tr key={row.label} className="bg-white hover:bg-[#FAFAFA] transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-[#171717]">{row.label}</td>
                    <td className="py-3.5 px-5 text-[#737373]">{row.resume}</td>
                    <td className="py-3.5 px-5 text-[#171717] font-medium">
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        {row.skillproof}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.section>

      {/* For Recruiters Contrast Card */}
      <motion.section
        id="recruiters"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto px-5 sm:px-6 py-20 scroll-mt-24"
      >
        <div className="bg-[#171717] text-white rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              For recruiters
            </p>
            <h2 className="text-3xl font-bold tracking-tight">
              Shortlist candidates with verified scores, not keyword dumps.
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">
              Post roles linked to specific skill assessments, inspect verified badge levels, and
              invite top-scoring candidates directly to interviews.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-neutral-200 text-[#171717] text-sm font-semibold transition-colors"
            >
              Hire with SkillProof
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/verify"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-neutral-700 hover:border-neutral-500 text-neutral-200 text-sm font-medium transition-colors"
            >
              Check a candidate ID
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Clean FAQ */}
      <motion.section
        id="faq"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="border-t border-[#EAEAEA] bg-white py-20 scroll-mt-24"
      >
        <div className="max-w-3xl mx-auto px-5 sm:px-6">
          <div className="text-center mb-10">
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
              FAQ
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[#171717]">
              Common questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-semibold text-[#171717]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#737373] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#525252] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Final CTA */}
      <section className="py-16 px-5 sm:px-6 text-center bg-[#FAFAFA] border-t border-[#EAEAEA]">
        <div className="max-w-xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
            Ready to prove what you can build?
          </h2>
          <p className="text-sm text-[#525252]">
            Create your free account with Google, GitHub, or email in seconds.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#171717] hover:bg-[#262626] text-white text-sm font-semibold transition-colors"
            >
              Get started free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#F3F4F6] border border-[#E5E7EB] text-[#171717] text-sm font-semibold transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
