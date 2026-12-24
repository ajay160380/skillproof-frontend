import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, ArrowLeft, ShieldAlert, Code2, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../services/api';
import { ProcessingState } from '../components/ProcessingState';

export function ScoreReveal() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>('pending');
  const [attempt, setAttempt] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingScore, setLoadingScore] = useState(true);
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    let pollInterval: any;

    const pollStatus = async () => {
      try {
        const statusRes = await api.get(`/assessments/${id}/status/`);
        setStatus(statusRes.data.status);

        if (statusRes.data.status === 'completed') {
          clearInterval(pollInterval);
          const detailRes = await api.get(`/assessments/${id}/`);
          setAttempt(detailRes.data);
          setLoadingScore(false);
        } else if (statusRes.data.status === 'failed') {
          clearInterval(pollInterval);
          const failureMsg =
            statusRes.data.message ||
            (statusRes.data.failure_reason === 'runner_unavailable'
              ? 'Automated code evaluation is temporarily unavailable.'
              : 'The evaluation engine was unable to process your submission.');
          setError(failureMsg);
          setLoadingScore(false);
        }
      } catch (err: any) {
        console.error('Score polling error:', err);
        if (err.response?.status === 401) {
          setError('Your session has expired. Please log in again.');
          clearInterval(pollInterval);
          setLoadingScore(false);
        } else if (err.response?.status === 404) {
          setError('This test attempt was not found.');
          clearInterval(pollInterval);
          setLoadingScore(false);
        }
      }
    };

    pollStatus();
    pollInterval = setInterval(pollStatus, 3000);

    return () => clearInterval(pollInterval);
  }, [id]);

  if (error || status === 'failed') {
    return (
      <div className="flex-1 min-h-[calc(100vh-80px)] bg-[#F5F5F5] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E5E7EB] shadow-sm rounded-2xl p-8 max-w-md w-full text-center">
          <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
            <XCircle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#171717] mb-1.5">Evaluation Failed</h1>
          <p className="text-sm text-[#525252] mb-6 leading-relaxed">
            {error || 'Unable to process your submission. Please try again.'}
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-2.5 px-4 bg-[#171717] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (loadingScore) {
    return (
      <div className="flex-1 min-h-[calc(100vh-80px)] bg-[#F5F5F5] p-6 flex items-center justify-center">
        <div className="max-w-md w-full">
          <ProcessingState label="ANALYZING TEST RESULTS..." />
        </div>
      </div>
    );
  }

  const score = attempt?.score;
  const overallScore = Number(score?.overall_score ?? 0);
  const subScores = Object.entries(score?.sub_scores || {});
  const cheatingFlags = score?.cheating_flags;
  const isHighSuspicion = cheatingFlags?.ai_suspicion_level === 'high';
  const passed = overallScore >= 60;
  const partial = overallScore >= 30 && overallScore < 60;

  const accentColor = passed ? '#16a34a' : partial ? '#d97706' : '#e11d48';
  const statusLabel = passed ? 'Passed' : partial ? 'Needs Work' : 'Not Passed';
  const statusClass = passed
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : partial
    ? 'bg-amber-50 text-amber-700 border-amber-200'
    : 'bg-rose-50 text-rose-700 border-rose-200';

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, overallScore)) / 100) * circumference;

  const dateStr = attempt?.completed_at
    ? new Date(attempt.completed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="flex-1 min-h-[calc(100vh-80px)] bg-[#F5F5F5] px-4 py-8 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg bg-white border border-[#E5E7EB] rounded-2xl shadow-sm overflow-hidden"
      >
        {/* Compact Header */}
        <div className="px-6 py-4 border-b border-[#F0F0F0] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${statusClass}`}>
                {passed ? <CheckCircle2 className="w-3 h-3" /> : partial ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                {statusLabel}
              </span>
              <span className="font-mono text-[10px] text-[#737373]">#{id} · {dateStr}</span>
            </div>
            <h1 className="text-base font-bold text-[#171717] truncate">
              {attempt?.test?.title || 'Assessment Result'}
            </h1>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Clean Horizontal Score Summary (no overlapping stamp) */}
          <div className="flex items-center gap-5 p-4 rounded-xl bg-[#FAFAFA] border border-[#EBEBEB]">
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r={radius} fill="none" stroke="#E5E7EB" strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-[#171717] leading-none">{overallScore}</span>
                <span className="font-mono text-[9px] text-[#737373] mt-0.5">/ 100</span>
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-sm font-bold text-[#171717]">
                {passed
                  ? 'Skill Verified'
                  : partial
                  ? 'Almost There — Keep Practicing'
                  : 'Score Below Passing Threshold'}
              </div>
              <p className="text-xs text-[#525252] mt-1 leading-relaxed">
                {passed
                  ? 'A verified badge has been issued or upgraded on your profile.'
                  : 'Score 60 or above to earn a verified skill badge.'}
              </p>
            </div>
          </div>

          {/* Compact Labeled Sub-Scores */}
          {subScores.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {subScores.map(([key, val]) => (
                <div
                  key={key}
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB]"
                >
                  <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#737373] truncate">
                    {key.replace(/_/g, ' ')}
                  </div>
                  <div className="text-lg font-bold text-[#171717] mt-0.5">
                    {String(val)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Clean Feedback Box */}
          {score?.ai_feedback_text && (
            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#EBEBEB]">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#737373] mb-1.5">
                Evaluation Feedback
              </div>
              <p className="text-xs text-[#404040] leading-relaxed whitespace-pre-line">
                {score.ai_feedback_text}
              </p>
            </div>
          )}

          {/* Subtle Integrity Warning */}
          {isHighSuspicion && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-[11px] text-rose-900 leading-relaxed">
                <strong className="font-semibold text-rose-700">Integrity Flag:</strong> Suspicious
                activity was logged during this session and factored into your score.
              </div>
            </div>
          )}

          {/* Collapsible Submitted Code Viewer */}
          {attempt?.code_submission && (
            <div className="rounded-xl border border-[#E5E7EB] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                className="w-full px-4 py-2.5 bg-[#FAFAFA] hover:bg-[#F3F4F6] flex items-center justify-between text-xs font-mono font-bold uppercase tracking-wider text-[#171717] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Code2 className="w-3.5 h-3.5 text-[#525252]" />
                  View Submitted Code
                </span>
                {showCode ? <ChevronUp className="w-4 h-4 text-[#737373]" /> : <ChevronDown className="w-4 h-4 text-[#737373]" />}
              </button>
              {showCode && (
                <pre className="p-4 bg-[#171717] text-[#E5E7EB] font-mono text-[11px] leading-relaxed overflow-x-auto max-h-64">
                  <code>{attempt.code_submission}</code>
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#FAFAFA] border-t border-[#F0F0F0] flex items-center justify-end">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] text-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
