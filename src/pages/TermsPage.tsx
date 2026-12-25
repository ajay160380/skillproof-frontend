import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText } from 'lucide-react';

export function TermsPage() {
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
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F5F5] border border-[#E5E7EB] text-[#171717] font-mono text-[10px] font-bold uppercase tracking-wider mb-3">
                <FileText className="w-3.5 h-3.5" />
                Terms of Service
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#171717]">Terms of Service</h1>
              <p className="text-xs font-mono text-[#737373] mt-2">Last updated: December 2026</p>
            </div>
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-t-full rounded-b-[24px] bg-[#F2EAE0] overflow-hidden flex items-end justify-center self-center sm:self-auto"
            >
              <img
                src="/characters/terms.jpg"
                alt="Engineer holding terms clipboard"
                className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
              />
            </motion.div>
          </div>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">1. Acceptance of Terms</h2>
            <p>
              By accessing or using SkillProof, you agree to comply with these Terms and our fairness
              and integrity guidelines.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">2. Assessment Integrity & Account Suspension</h2>
            <p>
              Assessments must be completed independently without external assistance, unauthorized
              copy-pasting, or bypassing fullscreen, camera, or screen-share monitoring. Violations may
              result in score penalties (capped at 30 points), badge revocation, or{' '}
              <strong>permanent account suspension</strong>.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">3. Credentials & Verification</h2>
            <p>
              SkillProof badges reflect assessment performance at the time of testing and are signed
              with HMAC-SHA256 for tamper detection. Badges may expire or be revoked if obtained
              through dishonest conduct.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">4. Acceptable Use</h2>
            <p>
              You agree not to submit malicious code designed to exploit the sandbox, upload harmful
              files, spam other users, or impersonate another individual or organization.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#404040] leading-relaxed">
            <h2 className="text-base font-bold text-[#171717]">5. Contact</h2>
            <p>
              Questions about these Terms can be submitted through our{' '}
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
