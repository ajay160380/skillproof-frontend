import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { CodingTest } from '../components/tests/CodingTest';
import { CommunicationTest } from '../components/tests/CommunicationTest';
import { PracticalTest } from '../components/tests/PracticalTest';
import { Loader } from '../components/Loader';
import toast from 'react-hot-toast';

export function TestScreen() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  
  // Anti-Cheat state
  const [tabSwitches, setTabSwitches] = useState(0);
  const [copyPasteAttempts, setCopyPasteAttempts] = useState(0);
  const [briefingAccepted, setBriefingAccepted] = useState(false);
  const tabSwitchesRef = useRef(0);
  
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches(prev => {
          const newCount = prev + 1;
          tabSwitchesRef.current = newCount;
          toast.error(`Warning: Tab switching is not allowed. Violation ${newCount}/3`);
          if (newCount >= 3) {
            toast.error('Test will be auto-submitted due to multiple tab switches.');
            // In a real scenario, we might force submit here. For now, just flag it heavily.
          }
          return newCount;
        });
      }
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    async function fetchAttempt() {
      try {
        const res = await api.get(`/assessments/${id}/`);
        if (res.data.status === 'completed' || res.data.status === 'processing' || res.data.status === 'failed') {
          navigate(`/score/${id}`);
          return;
        }
        setAttempt(res.data);
      } catch (err: any) {
        console.error('Failed to load test:', err);
        toast.error('Failed to load test session');
      } finally {
        setLoading(false);
      }
    }
    fetchAttempt();
  }, [id, navigate]);

  const handleSubmit = async (payload: any) => {
    setSubmitting(true);
    let retries = 3;
    let success = false;
    
    // Inject cheating flags
    let finalPayload = payload;
    if (payload instanceof FormData) {
      payload.append('cheating_flags', JSON.stringify({
        tab_switches: tabSwitchesRef.current,
        copy_paste_attempts: copyPasteAttempts
      }));
    } else {
      finalPayload = {
        ...payload,
        cheating_flags: {
          tab_switches: tabSwitchesRef.current,
          copy_paste_attempts: copyPasteAttempts
        }
      };
    }
    
    while (retries > 0 && !success) {
      try {
        const testType = attempt?.test?.test_type;
        const config = { timeout: 90000 };
        
        if (testType === 'communication') {
          await api.post(`/assessments/${id}/submit/`, finalPayload, config);
        } else {
          await api.post(`/assessments/${id}/submit/`, finalPayload, config);
        }
        
        success = true;
        navigate(`/score/${id}`);
      } catch (err: any) {
        retries -= 1;
        console.error(`Submit failed. Retries left: ${retries}`, err);
        if (err.response && err.response.status >= 400 && err.response.status < 500) {
           toast.error('Failed to submit test');
           break;
        }
        if (retries === 0) {
          toast.error('Failed to submit test. Network error or server unreachable.');
        } else {
          await new Promise(res => setTimeout(res, 3000));
        }
      }
    }
    setSubmitting(false);
  };

  const handleAntiCheatAction = (e: React.ClipboardEvent | React.MouseEvent, action: string) => {
    e.preventDefault();
    setCopyPasteAttempts(prev => prev + 1);
    toast.error(`${action} is disabled during assessment.`);
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center">
        <Loader text="Initializing Secure Environment..." size="lg" />
      </div>
    );
  }

  if (!attempt || !attempt.test) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="border border-seal/30 rounded-lg p-8 max-w-md text-center">
          <div className="font-sans tracking-tight text-2xl mb-3">Session Not Found</div>
          <p className="font-mono text-xs text-data mb-6">This test session does not exist or you do not have access to it.</p>
          <button onClick={() => navigate('/dashboard')} className="px-6 py-3 bg-[#0A0A0B] text-vellum font-mono text-xs uppercase tracking-widest hover:opacity-80 transition-colors rounded-md">
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const testType = attempt.test.test_type;

  return (
    <div className="flex-1 flex flex-col bg-[#0A0A0B] text-white">
      <header className="px-6 py-4 border-b border-[#2A2A2D] bg-[#141415] flex justify-between items-center">
        <div className="font-mono text-xs uppercase tracking-widest text-[#A0A0A3]">
          Active Session: <span className="text-white font-bold">{attempt.test.title}</span>
        </div>
        <div className="font-mono text-[10px] uppercase text-emerald-400 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 rounded-full font-bold">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          Proctoring Active
        </div>
      </header>

      {!briefingAccepted ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-[#0A0A0B]">
          <div className="max-w-xl w-full bg-[#141415] border border-[#2A2A2D] rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 text-lg">⚠️</span>
              <div>
                <h2 className="font-sans text-xl font-bold text-white tracking-tight">Assessment Integrity & Penalty Policy</h2>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#A0A0A3]">Read carefully before starting</p>
              </div>
            </div>

            <div className="space-y-4 my-6 font-sans text-sm text-[#E0E0E2] border-y border-[#2A2A2D] py-5">
              <div className="flex gap-3 items-start">
                <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">RULE 1</span>
                <p className="leading-relaxed">Keep your focus on this window throughout the assessment. Navigating away triggers a tab-switch penalty (-10 points).</p>
              </div>
              <div className="flex gap-3 items-start">
                <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">RULE 2</span>
                <p className="leading-relaxed">External code pasting is restricted (-15 points per large paste). Type your solution naturally.</p>
              </div>
              <div className="flex gap-3 items-start">
                <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">PENALTY CAP</span>
                <p className="leading-relaxed font-semibold text-white">Total integrity deductions are strictly capped at a maximum of 30 points. You will never lose more than 30 points to proctoring flags.</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-xl border border-[#2A2A2D] font-mono text-xs uppercase tracking-wider text-[#A0A0A3] hover:text-white hover:bg-white/5 transition-colors"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => setBriefingAccepted(true)}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20"
              >
                I Understand — Begin Assessment
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div 
          className="flex-1 flex flex-col relative"
          onCopy={(e) => handleAntiCheatAction(e, 'Copying')}
          onPaste={(e) => handleAntiCheatAction(e, 'Pasting')}
          onCut={(e) => handleAntiCheatAction(e, 'Cutting')}
          onContextMenu={(e) => handleAntiCheatAction(e, 'Right-click')}
        >
          {submitting && (
            <div className="absolute inset-0 bg-[#0A0A0B]/80 z-50 flex flex-col items-center justify-center">
              <Loader text="Submitting securely, this may take a moment..." size="lg" />
            </div>
          )}
          {testType === 'coding' ? (
            <CodingTest testId={id!} testData={attempt.test} onSubmit={handleSubmit} />
          ) : testType === 'practical' ? (
            <PracticalTest testId={id!} testData={attempt.test} onSubmit={handleSubmit} />
          ) : (
            <CommunicationTest testId={id!} testData={attempt.test} onSubmit={handleSubmit} />
          )}
        </div>
      )}
    </div>
  );
}
