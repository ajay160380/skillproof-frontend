import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Printer, Copy, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { BadgeIcon } from '../components/BadgeIcon';
import toast from 'react-hot-toast';

export function VerifyCertificate() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [verificationId, setVerificationId] = useState(id || '');
  const [badge, setBadge] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      handleVerify(id);
    }
  }, [id]);

  const handleVerify = async (uuid: string) => {
    if (!uuid) return;
    setLoading(true);
    setError(null);
    setBadge(null);

    try {
      const res = await api.get(`/badges/verify/${uuid}/`);
      setBadge(res.data);
      if (uuid !== id) {
        navigate(`/verify/${uuid}`);
      }
    } catch (err: any) {
      console.error(err);
      setError('Certificate not found or invalid Verification ID.');
      toast.error('Invalid Certificate');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify(verificationId.trim());
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/verify/${badge.verification_id}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Verification link copied!');
    });
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const isValid = badge?.valid !== false && !badge?.revoked;

  return (
    <div className="flex-1 flex flex-col items-center p-6 sm:p-10 bg-[#F5F5F5] text-[#171717] print:bg-white print:p-0">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8 print:hidden">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="mx-auto mb-4 w-32 h-32 rounded-t-full rounded-b-[24px] bg-emerald-100/60 overflow-hidden flex items-end justify-center"
          >
            <img
              src="/characters/badge.jpg"
              alt="Developer holding verified badge"
              className="w-[90%] h-[90%] object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
            />
          </motion.div>
          <h1 className="font-sans tracking-tight text-3xl font-bold mb-2 text-[#171717]">
            Verify Credential
          </h1>
          <p className="text-sm text-[#525252]">
            Enter a Verification ID to validate a SkillProof certificate.
          </p>
        </div>

        <form onSubmit={onSubmit} className="flex gap-3 mb-8 print:hidden">
          <input
            type="text"
            placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
            value={verificationId}
            onChange={(e) => setVerificationId(e.target.value)}
            className="flex-1 px-4 py-2.5 bg-white border border-[#E5E7EB] rounded-xl font-mono text-xs focus:outline-none focus:border-[#171717] transition-colors text-[#171717]"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-[#171717] hover:bg-[#262626] text-white font-mono text-xs uppercase tracking-wider rounded-xl transition-colors disabled:opacity-50 font-semibold"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-mono text-xs text-center print:hidden">
            {error}
          </div>
        )}

        {badge && (
          <div className="border border-[#E5E7EB] bg-white rounded-2xl p-8 shadow-sm print:shadow-none print:border-2 print:border-[#171717]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-[#F0F0F0]">
              <div
                className={`inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider font-bold px-3 py-1 rounded-full border ${
                  isValid
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {isValid ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Certificate
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    {badge.revoked ? 'Revoked' : 'Invalid Signature'}
                  </>
                )}
              </div>

              <div className="font-mono text-[11px] text-[#737373] text-left sm:text-right">
                <div>Issued: {new Date(badge.issued_at).toLocaleDateString()}</div>
                <div className="truncate max-w-[260px]">ID: {badge.verification_id}</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-8 items-center sm:items-start">
              <div className="w-36 h-36 shrink-0 flex items-center justify-center rounded-2xl bg-[#FAFAFA] border border-[#EBEBEB]">
                <BadgeIcon level={badge.badge_level} size={110} />
              </div>

              <div className="flex-1 w-full">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#737373] mb-1">
                  SkillProof Certified
                </div>
                <h2 className="font-sans tracking-tight text-2xl font-bold text-[#171717] mb-1">
                  {badge.skill_category?.name || badge.skill_name || 'Verified Skill'}
                </h2>
                <div className="font-mono text-xs text-emerald-700 font-bold mb-5 uppercase tracking-wider">
                  {badge.badge_level} Level
                </div>

                <div className="bg-[#FAFAFA] p-4 rounded-xl border border-[#EBEBEB] mb-5 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#525252]">
                    Overall Score
                  </span>
                  <span className="font-sans tracking-tight text-2xl font-bold text-[#171717]">
                    {badge.overall_score}%
                  </span>
                </div>

                {badge.sub_scores && Object.keys(badge.sub_scores).length > 0 && (
                  <div className="mb-5">
                    <h3 className="font-mono text-[10px] uppercase tracking-widest text-[#737373] font-bold mb-2.5">
                      Score Breakdown
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {Object.entries(badge.sub_scores).map(([key, val]) => (
                        <div
                          key={key}
                          className="flex justify-between items-center text-xs px-3 py-2 rounded-lg bg-[#FAFAFA] border border-[#F0F0F0]"
                        >
                          <span className="capitalize text-[#525252]">{key.replace(/_/g, ' ')}</span>
                          <span className="font-mono font-bold text-[#171717]">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-[11px] font-mono text-[#737373]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  HMAC-SHA256 signed credential · Verify at /verify/{String(badge.verification_id).slice(0, 8)}…
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#F0F0F0] flex flex-wrap justify-end gap-2.5 print:hidden">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F5F5F5] text-[#171717] font-mono text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Link
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] text-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                Download / Print PDF
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
