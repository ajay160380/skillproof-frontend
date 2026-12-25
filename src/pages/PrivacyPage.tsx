import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export function PrivacyPage() {
  return (
    <div className="flex-1 bg-[#FAFAFA] text-[#171717] px-5 sm:px-6 py-12 sm:py-16">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-[#525252] hover:text-[#171717] mb-8 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <div className="bg-white border border-[#E5E7EB] rounded-3xl p-8 sm:p-10 space-y-8 shadow-sm">
          <div className="border-b border-[#F0F0F0] pb-6 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10px] font-bold uppercase tracking-wider mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                Legal & Privacy
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#171717]">Privacy Policy</h1>
              <p className="text-xs font-mono text-[#737373] mt-2">Last updated: December 2026</p>
            </div>
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-t-full rounded-b-[24px] bg-emerald-100/60 overflow-hidden flex items-end justify-center self-center sm:self-auto"
            >
              <img
                src="/characters/privacy.jpg"
                alt="Developer holding privacy shield"
                className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
              />
            </motion.div>
          </div>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">1. Information We Collect</h2>
            <p>
              When you create a SkillProof account via email, Google, or GitHub, we collect your name,
              email address, chosen username, role (candidate or recruiter), and optional profile details
              (headline, bio, portfolio projects, education, experience, and links).
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">2. Resumes & Assessment Submissions</h2>
            <p>
              Uploaded resumes are stored securely to extract skills and match relevant assessments.
              Code submissions and audio recordings are processed solely to evaluate your assessment
              and generate scores, feedback, and verifiable badges.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">3. Camera & Screen Monitoring Privacy</h2>
            <p>
              During assessments, face and eye-gaze checks run <strong>locally inside your browser</strong>{' '}
              using Google MediaPipe Face Landmarker. Your webcam video and screen share stream are{' '}
              <strong>not recorded or uploaded</strong> to SkillProof servers. Only numeric integrity
              flags (such as tab switches, paste counts, or sustained look-away events) are stored with
              your attempt.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">4. Public Profiles & Certificates</h2>
            <p>
              Your public profile (<code>/profile/&lt;username&gt;</code>) and badge verification links
              (<code>/verify/&lt;id&gt;</code>) never expose your private email address.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">5. Contact & Data Requests</h2>
            <p>
              To request account deletion or ask privacy questions, reach out via our{' '}
              <Link to="/contact" className="text-emerald-700 font-semibold underline underline-offset-2">
                Contact Page
              </Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
