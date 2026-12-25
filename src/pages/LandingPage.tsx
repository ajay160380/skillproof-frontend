import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Code2,
  ShieldCheck,
  FileText,
  Eye,
  Briefcase,
  Sparkles,
  Plus,
  Terminal,
  Award,
  Cpu,
  Database,
  MessageSquare,
  Layers,
  Clock,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { InteractiveHero } from '../components/landing/InteractiveHero';

const FEATURES = [
  {
    icon: FileText,
    title: 'Resume-Matched Tests',
    desc: 'Extract real skills from your PDF or DOCX resume and unlock targeted, non-repeating medium-to-hard assessments automatically.',
  },
  {
    icon: Terminal,
    title: 'Live Code Sandbox',
    desc: 'Test solutions against real cases before submitting. Deterministic pass rates—not LLM guesswork—drive your correctness score.',
  },
  {
    icon: Eye,
    title: 'Browser-Native Integrity',
    desc: 'Eye-gaze & face presence (MediaPipe), fullscreen lock, and screen share run privately inside your browser with zero video uploads.',
  },
  {
    icon: ShieldCheck,
    title: 'HMAC-Signed Credentials',
    desc: 'Every earned badge carries a unique Verification ID and HMAC-SHA256 signature that recruiters can validate in one click.',
  },
  {
    icon: Briefcase,
    title: 'Skill-First Hiring',
    desc: 'Unlock matched recruiter roles automatically as you pass assessments and showcase verified engineering proof.',
  },
  {
    icon: Sparkles,
    title: 'Actionable AI Insights',
    desc: 'Receive clear code quality reviews, skill-gap radar breakdowns, and a structured roadmap tailored to your score history.',
  },
];

const TRACKS = [
  {
    name: 'Python & Django',
    level: 'Medium–Hard',
    levelTone: 'text-amber-300 bg-amber-400/10 ring-amber-400/20',
    time: '30m',
    stack: 'Algorithms · ORM · REST APIs',
    icon: Terminal,
    accent: 'from-emerald-400/20 to-teal-400/5 text-emerald-300',
  },
  {
    name: 'JavaScript & React',
    level: 'Medium–Hard',
    levelTone: 'text-amber-300 bg-amber-400/10 ring-amber-400/20',
    time: '30–45m',
    stack: 'Sliding Window · Hooks · State',
    icon: Layers,
    accent: 'from-orange-300/20 to-amber-300/5 text-orange-200',
  },
  {
    name: 'Data Science & ML',
    level: 'Medium',
    levelTone: 'text-emerald-300 bg-emerald-400/10 ring-emerald-400/20',
    time: '20–30m',
    stack: 'Pandas · Feature Eng. · Sklearn',
    icon: Cpu,
    accent: 'from-sky-400/20 to-cyan-400/5 text-sky-300',
  },
  {
    name: 'C / C++ Core',
    level: 'Medium',
    levelTone: 'text-emerald-300 bg-emerald-400/10 ring-emerald-400/20',
    time: '30m',
    stack: 'Arrays · Memory · Complexity',
    icon: Code2,
    accent: 'from-violet-400/20 to-purple-400/5 text-violet-300',
  },
  {
    name: 'SQL & Databases',
    level: 'Medium',
    levelTone: 'text-emerald-300 bg-emerald-400/10 ring-emerald-400/20',
    time: '30m',
    stack: 'Joins · Aggregations · Filtering',
    icon: Database,
    accent: 'from-emerald-400/20 to-lime-400/5 text-emerald-300',
  },
  {
    name: 'Communication',
    level: 'All Levels',
    levelTone: 'text-neutral-200 bg-white/10 ring-white/15',
    time: '10–15m',
    stack: 'Clarity · Confidence · Structure',
    icon: MessageSquare,
    accent: 'from-[#FBE2CC]/25 to-orange-200/5 text-[#FBE2CC]',
  },
];

const COMPARISON = [
  { area: 'Skill claims', resume: 'Self-reported bullets', skillproof: 'Verified assessment scores' },
  { area: 'Code proof', resume: 'Static GitHub links', skillproof: 'Live sandbox test pass rates' },
  { area: 'Trust signal', resume: 'Manual HR screening', skillproof: 'HMAC-SHA256 signed badges' },
  { area: 'Retake fairness', resume: 'Unverifiable history', skillproof: 'Non-repeating dynamic problems' },
  { area: 'Portfolio', resume: 'Plain text PDF', skillproof: 'Screenshots, live links & certs' },
];

const SCORING_TABS = {
  coding: {
    label: 'Coding',
    summary: '70% Pass Rate · 20% Quality · 10% Process',
    items: [
      { name: 'Automated Test Correctness', weight: 70, note: 'Computed strictly from sandbox test-case pass rate.' },
      { name: 'Code Quality & Structure', weight: 20, note: 'Readability, edge-case handling, and clean logic.' },
      { name: 'Debugging & Process', weight: 10, note: 'Iteration discipline and submission completeness.' },
    ],
  },
  communication: {
    label: 'Communication',
    summary: 'Clarity · Confidence · Technical Structure',
    items: [
      { name: 'Clarity & Articulation', weight: 40, note: 'Transcript coherence and filler-word control.' },
      { name: 'Confidence & Pacing', weight: 30, note: 'Derived from real audio duration and WPM.' },
      { name: 'Technical Structure', weight: 30, note: 'Logical explanation of reasoning and trade-offs.' },
    ],
  },
};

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
    a: 'Yes. Every badge has a unique Verification ID and HMAC-SHA256 signature. Share your /verify/<id> link so anyone can validate authenticity and print a PDF.',
  },
  {
    q: 'Do I get the same question if I retake a test?',
    a: 'No. Each new attempt selects a different unseen problem from our dynamic medium-to-hard question bank matched to your resume skills.',
  },
];

const REVEAL = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
};

function FloatingCredentialCard() {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const score = 92;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-full max-w-sm mx-auto lg:ml-auto lg:mr-0">
      {/* Soft ambient spotlight glow (no boxy wireframe) */}
      <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-emerald-200/45 via-teal-100/20 to-transparent blur-2xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 22, rotate: -1 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -6, transition: { duration: 0.25 } }}
        className="relative bg-white/95 backdrop-blur-xl rounded-[28px] p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.22)] ring-1 ring-black/[0.06]"
      >
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-400">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Verified
          </span>
          <span>SP · 998234</span>
        </div>

        <div className="my-7 flex items-center gap-5">
          <div className="relative w-[84px] h-[84px] shrink-0">
            <svg className="w-[84px] h-[84px] -rotate-90" viewBox="0 0 84 84">
              <circle cx="42" cy="42" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="5.5" />
              <motion.circle
                cx="42"
                cy="42"
                r={radius}
                fill="none"
                stroke="#16A34A"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                whileInView={{ strokeDashoffset: offset }}
                viewport={{ once: true }}
                transition={{ duration: 1.15, delay: 0.2, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold tracking-tight text-neutral-900 leading-none">{score}</span>
              <span className="text-[9px] font-mono text-neutral-400 mt-0.5">/ 100</span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-400">Platinum</p>
            <h3 className="text-xl font-semibold tracking-tight text-neutral-900 mt-0.5 truncate">
              Python Engineering
            </h3>
            <p className="text-xs text-neutral-500 mt-1">4 / 4 test cases passed</p>
          </div>
        </div>

        <div className="space-y-3 pt-5 border-t border-neutral-100">
          {[
            { label: 'Correctness', value: 100 },
            { label: 'Code Quality', value: 88 },
            { label: 'Debugging', value: 84 },
          ].map((m, idx) => (
            <div key={m.label} className="space-y-1.5">
              <div className="flex justify-between text-[12px]">
                <span className="text-neutral-500">{m.label}</span>
                <span className="font-mono font-semibold text-neutral-900">{m.value}%</span>
              </div>
              <div className="h-[3px] rounded-full bg-neutral-100 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${m.value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.85, delay: 0.25 + idx * 0.1, ease: 'easeOut' }}
                  className="h-full rounded-full bg-neutral-900"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-[11px] font-mono text-neutral-400">
          <span className="inline-flex items-center gap-1.5 text-neutral-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            HMAC-SHA256 Signed
          </span>
          <span>Live Preview</span>
        </div>
      </motion.div>
    </div>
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
    <div className="flex-1 bg-white text-neutral-900 font-sans overflow-x-hidden">
      {/* 1. Original Interactive Character Hero (untouched top navbar + character) */}
      <InteractiveHero />

      {/* 2. Open Editorial Manifesto + Floating Credential */}
      <section className="relative bg-[#FAFAFA] py-24 lg:py-32 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <motion.div {...REVEAL} className="lg:col-span-7 space-y-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Verified Signal
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.035em] leading-[1.04] text-neutral-950">
              Prove your skills.
              <br />
              <span className="text-neutral-400">Don’t just list them.</span>
            </h2>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl font-normal">
              Upload your resume, solve dynamic coding challenges in a live sandbox, and earn
              HMAC-signed certificates recruiters can actually verify.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-medium transition-all"
              >
                Start for free
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/verify"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-950 underline underline-offset-4 decoration-neutral-300 hover:decoration-neutral-900 transition-colors"
              >
                Verify a certificate
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-2 pt-4 text-xs font-mono text-neutral-500">
              <span className="inline-flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5" /> Python · JS · C/C++</span>
              <span className="inline-flex items-center gap-1.5"><Award className="w-3.5 h-3.5" /> Printable PDF</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Google & GitHub</span>
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            <FloatingCredentialCard />
          </div>
        </div>
      </section>

      {/* 3. Open 3-Step Editorial Process (NO boxes — pure hairline rules + oversized numerals) */}
      <section id="how-it-works" className="bg-white py-24 lg:py-28 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <motion.div {...REVEAL} className="max-w-2xl mb-16">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700 mb-3">
              How it works
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-neutral-950">
              From static resume to verified proof in three steps.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
            {[
              {
                num: '01',
                title: 'Upload your resume',
                desc: 'We extract your real stack automatically and match you with targeted coding and communication challenges.',
                img: '/characters/resume.jpg',
                alt: 'Developer holding verified resume',
                archBg: 'bg-[#FBE2CC]/55',
              },
              {
                num: '02',
                title: 'Solve live in the sandbox',
                desc: 'Write, run, and verify your code against real test cases with fullscreen, camera, and screen monitoring.',
                img: '/characters/coding.jpg',
                alt: 'Engineer coding on a laptop',
                archBg: 'bg-emerald-100/60',
              },
              {
                num: '03',
                title: 'Share signed credentials',
                desc: 'Pass with 60+ to earn an HMAC-SHA256 signed badge you can print as PDF or share directly with recruiters.',
                img: '/characters/badge.jpg',
                alt: 'Developer holding verified shield badge',
                archBg: 'bg-[#F2EAE0]',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col"
              >
                <div className="relative mb-6 flex justify-center pt-3">
                  <div
                    className={`w-48 h-48 sm:w-52 sm:h-52 rounded-t-full rounded-b-[28px] ${item.archBg} overflow-hidden flex items-end justify-center transition-transform duration-300 group-hover:-translate-y-1.5`}
                  >
                    <motion.img
                      src={item.img}
                      alt={item.alt}
                      loading="lazy"
                      initial={{ y: 12 }}
                      whileInView={{ y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.15 + idx * 0.1 }}
                      className="w-[88%] h-[88%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
                    />
                  </div>
                </div>
                <div className="pt-5 border-t border-neutral-200">
                  <span className="block text-4xl sm:text-5xl font-light tracking-tighter text-neutral-300 group-hover:text-emerald-600 transition-colors mb-3">
                    {item.num}
                  </span>
                  <h3 className="text-xl font-semibold tracking-tight text-neutral-950 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-neutral-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Editorial Features Spec List (NO boxy grid!) */}
      <section id="features" className="bg-[#FAFAFA] py-24 lg:py-28 border-t border-neutral-200/70 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <motion.div {...REVEAL} className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start space-y-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Platform
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-neutral-950 leading-tight">
              Engineered for signal, not fluff.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Every part of SkillProof is built to replace unverifiable claims with transparent,
              reproducible evidence.
            </p>
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pt-3 flex justify-center lg:justify-start"
            >
              <div className="w-56 h-56 rounded-t-full rounded-b-[32px] bg-emerald-100/55 overflow-hidden flex items-end justify-center">
                <img
                  src="/characters/proctor.jpg"
                  alt="Engineer reviewing security and integrity shield"
                  loading="lazy"
                  className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
                />
              </div>
            </motion.div>
          </motion.div>

          <div className="lg:col-span-8 divide-y divide-neutral-200">
            {FEATURES.map(({ icon: Icon, title, desc }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="py-7 first:pt-0 flex items-start gap-5 group"
              >
                <div className="mt-0.5 text-neutral-400 group-hover:text-emerald-600 transition-colors shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold tracking-tight text-neutral-950 mb-1.5">
                    {title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-neutral-600 leading-relaxed max-w-2xl">
                    {desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Refined Warm-Obsidian Contrast Band: Scoring Model + Interactive Track Grid */}
      <section className="relative bg-[#131211] text-white py-24 lg:py-28 overflow-hidden">
        {/* Soft dual ambient glows */}
        <div className="absolute -top-24 left-1/4 w-[620px] h-[340px] bg-emerald-500/[0.11] blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/5 w-[520px] h-[280px] bg-[#FBE2CC]/[0.07] blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 sm:px-8 space-y-20">
          {/* Scoring Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <motion.div {...REVEAL} className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 ring-1 ring-emerald-400/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
                  Scoring Model
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.1]">
                Deterministic first.
                <br />
                <span className="text-neutral-400">AI feedback second.</span>
              </h2>

              <p className="text-sm sm:text-[15px] text-neutral-400 leading-relaxed max-w-md">
                Correctness is anchored strictly to sandbox test pass rates—never invented by an
                LLM. Every point is explainable and reproducible.
              </p>

              {/* Segmented Pill Toggle */}
              <div className="inline-flex p-1 rounded-full bg-white/[0.06] ring-1 ring-white/10">
                {(['coding', 'communication'] as const).map((tab) => {
                  const active = scoringTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setScoringTab(tab)}
                      className={`relative px-5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        active ? 'text-neutral-950' : 'text-neutral-300 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="scoring-tab-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-white shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{SCORING_TABS[tab].label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Trust Pills */}
              <div className="flex flex-wrap gap-2.5 pt-1 text-[11px] font-mono text-neutral-300">
                <span className="px-3 py-1.5 rounded-full bg-white/[0.04] ring-1 ring-white/[0.08]">
                  Passing score: <strong className="text-emerald-300">60+</strong>
                </span>
                <span className="px-3 py-1.5 rounded-full bg-white/[0.04] ring-1 ring-white/[0.08]">
                  Max integrity cap: <strong className="text-[#FBE2CC]">−30 pts</strong>
                </span>
              </div>
            </motion.div>

            <motion.div {...REVEAL} className="lg:col-span-7 space-y-5">
              {/* Stacked Visual Weight Bar */}
              <div className="rounded-3xl bg-white/[0.03] ring-1 ring-white/[0.08] p-6 sm:p-7 backdrop-blur-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-400">
                    Weight Distribution
                  </span>
                  <span className="font-mono text-[11px] text-emerald-300 font-semibold">
                    {activeScoring.summary}
                  </span>
                </div>

                <div className="h-3.5 w-full rounded-full bg-white/[0.06] overflow-hidden flex gap-1 p-0.5">
                  {activeScoring.items.map((item, i) => {
                    const barColors = ['bg-emerald-400', 'bg-[#FBE2CC]', 'bg-sky-300'];
                    return (
                      <motion.div
                        key={`${scoringTab}-bar-${item.name}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.weight}%` }}
                        transition={{ duration: 0.65, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${barColors[i]}`}
                        title={`${item.name}: ${item.weight}%`}
                      />
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={scoringTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3"
                  >
                    {activeScoring.items.map((item, i) => {
                      const dotColors = ['bg-emerald-400', 'bg-[#FBE2CC]', 'bg-sky-300'];
                      const textColors = ['text-emerald-300', 'text-[#FBE2CC]', 'text-sky-300'];
                      const fillColors = ['bg-emerald-400', 'bg-[#FBE2CC]', 'bg-sky-300'];
                      return (
                        <div
                          key={item.name}
                          className="rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] ring-1 ring-white/[0.06] p-4 sm:p-5 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div className="flex items-center gap-2.5">
                              <span className={`w-2 h-2 rounded-full shrink-0 ${dotColors[i]}`} />
                              <span className="text-[15px] font-medium text-white">{item.name}</span>
                            </div>
                            <span className={`font-mono text-xl font-semibold tabular-nums ${textColors[i]}`}>
                              {item.weight}%
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-neutral-400 pl-[18px] mb-3">
                            {item.note}
                          </p>
                          <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.weight}%` }}
                              transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease: 'easeOut' }}
                              className={`h-full rounded-full ${fillColors[i]}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Interactive Assessment Tracks Grid */}
          <div className="pt-14 border-t border-white/[0.08]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <div className="inline-flex items-center gap-2 mb-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FBE2CC]" />
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FBE2CC]">
                    Assessment Tracks
                  </p>
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  Built across modern engineering stacks
                </h3>
              </div>
              <Link
                to="/register"
                className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] ring-1 ring-white/10 text-sm font-medium text-white transition-all"
              >
                Explore all tracks
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {TRACKS.map((track, idx) => {
                const Icon = track.icon;
                return (
                  <motion.div
                    key={track.name}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                  >
                    <Link
                      to="/register"
                      className="group flex flex-col h-full p-5 sm:p-6 rounded-2xl bg-white/[0.035] hover:bg-white/[0.065] ring-1 ring-white/[0.08] hover:ring-emerald-400/35 transition-all duration-200 hover:-translate-y-1"
                    >
                      <div className="flex items-start justify-between gap-3 mb-5">
                        <div
                          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${track.accent} ring-1 ring-white/10 flex items-center justify-center shrink-0`}
                        >
                          <Icon className="w-5 h-5" strokeWidth={1.8} />
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold ring-1 ${track.levelTone}`}
                        >
                          {track.level}
                        </span>
                      </div>

                      <h4 className="text-lg font-semibold tracking-tight text-white group-hover:text-emerald-300 transition-colors mb-1.5">
                        {track.name}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed mb-6">
                        {track.stack}
                      </p>

                      <div className="mt-auto pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono text-neutral-400">
                          <Clock className="w-3.5 h-3.5" />
                          {track.time}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-neutral-300 group-hover:text-emerald-300 transition-colors">
                          Start
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Clean Borderless Comparison Rows */}
      <section className="bg-white py-24 lg:py-28">
        <div className="max-w-5xl mx-auto px-6 sm:px-8">
          <motion.div {...REVEAL} className="max-w-xl mb-14">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700 mb-3">
              Why SkillProof
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-neutral-950">
              Resumes make claims. Profiles show proof.
            </h2>
          </motion.div>

          <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
            <div className="hidden sm:grid grid-cols-12 py-3 font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
              <div className="col-span-4">Dimension</div>
              <div className="col-span-4">Traditional Resume</div>
              <div className="col-span-4 text-emerald-700 font-bold">SkillProof</div>
            </div>
            {COMPARISON.map((row) => (
              <div
                key={row.area}
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center text-sm"
              >
                <div className="sm:col-span-4 font-semibold text-neutral-950">{row.area}</div>
                <div className="sm:col-span-4 text-neutral-400">{row.resume}</div>
                <div className="sm:col-span-4 font-medium text-neutral-900 inline-flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  {row.skillproof}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. For Recruiters — Editorial Split with 3D Character */}
      <section id="recruiters" className="bg-[#FAFAFA] py-20 lg:py-24 border-y border-neutral-200/70 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div {...REVEAL} className="lg:col-span-7 space-y-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
              For Recruiters
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-neutral-950">
              Shortlist on verified ability, not keyword matching.
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed max-w-xl">
              Post roles linked directly to assessments, inspect signed credentials, and invite
              high-scoring engineers straight to interviews.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-medium transition-colors"
              >
                Hire with SkillProof
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/verify"
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full text-sm font-medium text-neutral-800 hover:bg-neutral-200/60 transition-colors"
              >
                Verify a candidate
              </Link>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-64 h-64 sm:w-72 sm:h-72 rounded-t-full rounded-b-[36px] bg-[#FBE2CC]/55 overflow-hidden flex items-end justify-center"
            >
              <img
                src="/characters/recruiter.jpg"
                alt="Recruiter reviewing verified candidates"
                loading="lazy"
                className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
              />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 8. Minimal Underline FAQ with 3D Character */}
      <section id="faq" className="bg-white py-24 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <motion.div {...REVEAL} className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700 mb-3">
                FAQ
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-neutral-950">
                Answers before you begin.
              </h2>
            </div>
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pt-2 flex justify-center lg:justify-start"
            >
              <div className="w-56 h-56 rounded-t-full rounded-b-[32px] bg-[#FBE2CC]/55 overflow-hidden flex items-end justify-center">
                <img
                  src="/characters/faq.jpg"
                  alt="Developer thinking with question icon"
                  loading="lazy"
                  className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
                />
              </div>
            </motion.div>
          </motion.div>

          <div className="lg:col-span-7 divide-y divide-neutral-200 border-t border-b border-neutral-200">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-medium text-neutral-950 hover:text-emerald-700 transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <Plus
                      className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-45 text-emerald-600' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm sm:text-[15px] text-neutral-600 leading-relaxed max-w-2xl">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Airy Final CTA with Celebratory 3D Character */}
      <section className="relative bg-[#FAFAFA] border-t border-neutral-200/70 py-24 px-6 sm:px-8 text-center overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[520px] h-[220px] bg-emerald-200/35 blur-[100px] rounded-full" />
        </div>
        <motion.div {...REVEAL} className="relative max-w-2xl mx-auto space-y-5">
          <motion.div
            whileHover={{ scale: 1.05, rotate: -2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="mx-auto w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-[#FBE2CC]/55 overflow-hidden flex items-end justify-center mb-2"
          >
            <img
              src="/characters/celebrate.jpg"
              alt="Smiling developer waving ready to start"
              loading="lazy"
              className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
            />
          </motion.div>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-neutral-950">
            Ready to prove what you can build?
          </h2>
          <p className="text-base text-neutral-600">
            Create your free account with Google, GitHub, or email in seconds.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-medium transition-all"
            >
              Get started free
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full bg-white hover:bg-neutral-100 ring-1 ring-neutral-200 text-neutral-900 text-sm font-medium transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
