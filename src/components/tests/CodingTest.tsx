import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import toast from 'react-hot-toast';
import { Play, Send, CheckCircle2, XCircle, AlertTriangle, Loader2, Terminal, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../../services/api';
import { useIntegrityMonitor } from '../../hooks/useIntegrityMonitor';
import { IntegrityNotice } from '../IntegrityNotice';

interface AssignedQuestion {
  id?: string;
  title?: string;
  difficulty?: string;
  language?: string;
  problem_statement?: string;
  starter_code?: string;
  test_cases?: Array<{ input: string; expected_output: string; function_name?: string }>;
}

interface CodingTestProps {
  testId: string;
  testData?: any;
  assignedQuestion?: AssignedQuestion | null;
  onSubmit: (payload: any) => void;
}

interface RunDetail {
  passed?: boolean;
  actual?: string;
  expected?: string;
  error?: string;
}

interface RunResult {
  passed: number;
  total: number;
  pass_rate: number;
  language?: string;
  details: RunDetail[];
}

function getMonacoLanguage(lang?: string, title?: string): string {
  const combined = `${lang || ''} ${title || ''}`.toLowerCase();
  if (combined.includes('javascript') || combined.includes('react') || combined.includes('node')) return 'javascript';
  if (combined.includes('java') && !combined.includes('javascript')) return 'java';
  if (combined.includes('c++') || combined.includes('cpp')) return 'cpp';
  if (/\bc\b/.test(combined)) return 'c';
  return 'python';
}

export function CodingTest({ testId, testData, assignedQuestion, onSubmit }: CodingTestProps) {
  const q = assignedQuestion || {};
  const title = q.title || testData?.title || 'Coding Challenge';
  const difficulty = q.difficulty || testData?.difficulty || 'medium';
  const statement = q.problem_statement || testData?.problem_statement || testData?.instructions || 'Solve the problem below.';
  const testCases = (q.test_cases && q.test_cases.length > 0 ? q.test_cases : testData?.test_cases) || [];
  const monacoLang = getMonacoLanguage(q.language, testData?.title);

  const defaultStarter =
    q.starter_code ||
    (monacoLang === 'javascript'
      ? '// Write your solution here\n\n'
      : monacoLang === 'java'
      ? '// Write your Java solution here\n\n'
      : '# Write your solution here\n\n');

  const [code, setCode] = useState(defaultStarter);
  const [submitting, setSubmitting] = useState(false);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [pasteCount, setPasteCount] = useState(0);
  const { tabSwitches, devtoolsDetected } = useIntegrityMonitor(true);

  useEffect(() => {
    setCode(defaultStarter);
  }, [defaultStarter]);

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('Write some code before running.');
      return;
    }
    setRunning(true);
    setRunError(null);
    setConsoleOpen(true);
    try {
      const res = await api.post('/assessments/run-code/', {
        attempt_id: Number(testId),
        code_submission: code,
      });
      setRunResult(res.data);
      if (res.data.passed === res.data.total && res.data.total > 0) {
        toast.success(`All ${res.data.total} test cases passed!`);
      } else {
        toast(`${res.data.passed}/${res.data.total} test cases passed`, { icon: '🧪' });
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not execute code right now. Please try again.';
      setRunResult(null);
      setRunError(msg);
      toast.error(msg);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    await onSubmit({
      code_submission: code,
      keystroke_log: {
        paste_count: pasteCount,
        tab_switches: tabSwitches,
        devtools_detected: devtoolsDetected,
      },
    });
    setSubmitting(false);
  };

  const handleEditorDidMount = (editor: any) => {
    editor.onDidPaste(() => {
      setPasteCount((prev) => prev + 1);
      toast('Code paste detected — logged as client-reported activity.', {
        icon: '📋',
        style: { background: '#FFFBEB', color: '#D97706', border: '1px solid #F59E0B' },
      });
    });
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#F5F5F5] text-[#171717] min-h-[calc(100vh-65px)]">
      {/* Left Problem Panel */}
      <div className="w-full md:w-[36%] border-r border-[#E5E7EB] bg-white p-6 flex flex-col overflow-y-auto max-h-[calc(100vh-65px)]">
        <IntegrityNotice />

        {/* Proctoring Active Banner */}
        <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[10px] uppercase font-bold text-emerald-700 tracking-wider">
              Monitor Active
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[10px] text-[#737373]">
            <span>
              Switches:{' '}
              <strong className={tabSwitches > 0 ? 'text-red-500' : 'text-[#171717]'}>{tabSwitches}</strong>
            </span>
            <span>
              Pastes:{' '}
              <strong className={pasteCount > 0 ? 'text-amber-600' : 'text-[#171717]'}>{pasteCount}</strong>
            </span>
          </div>
        </div>

        <h2 className="font-sans font-bold text-2xl text-[#171717] mb-2 leading-tight">{title}</h2>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span
            className={`inline-block w-fit font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-bold ${
              difficulty === 'easy'
                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                : difficulty === 'hard'
                ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                : 'bg-amber-500/10 text-amber-700 border-amber-500/20'
            }`}
          >
            {difficulty} • {testData?.duration_minutes || 45}min
          </span>
          {assignedQuestion?.id && (
            <span className="inline-block w-fit font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-[#E5E7EB] bg-[#F5F5F5] text-[#525252]">
              Dynamic Question
            </span>
          )}
        </div>

        <div className="font-mono text-xs text-[#404040] leading-relaxed mb-6 bg-[#F5F5F5] p-4 rounded-xl border border-[#E5E7EB] whitespace-pre-wrap">
          {statement}
        </div>

        {testCases.length > 0 && (
          <div className="mb-6 space-y-2.5">
            <div className="font-mono text-[10px] text-[#737373] uppercase tracking-widest font-bold">
              Sample Test Cases ({testCases.length})
            </div>
            {testCases.slice(0, 3).map((tc: any, i: number) => (
              <div
                key={i}
                className="bg-[#F5F5F5] border border-[#E5E7EB] rounded-xl p-3 font-mono text-xs text-[#404040] space-y-1"
              >
                <div>
                  <span className="text-[#737373]">Input:</span>{' '}
                  <code className="text-emerald-700 break-all">{String(tc.input)}</code>
                </div>
                <div>
                  <span className="text-[#737373]">Expected:</span>{' '}
                  <code className="text-[#171717] font-bold break-all">{String(tc.expected_output)}</code>
                </div>
              </div>
            ))}
            {testCases.length > 3 && (
              <p className="font-mono text-[10px] text-[#737373]">
                +{testCases.length - 3} additional test case(s) evaluated on Run / Submit.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Right Editor + Top Action Bar + Live Output Console */}
      <div className="flex-1 flex flex-col bg-[#1E1E1E] min-h-[calc(100vh-65px)]">
        {/* Top Run & Submit Toolbar */}
        <div className="px-4 py-2.5 bg-white border-b border-[#E5E7EB] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-[#F5F5F5] border border-[#E5E7EB] font-mono text-[10px] font-bold uppercase tracking-wider text-[#171717]">
              {monacoLang}
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#737373] uppercase tracking-wider">
              Live Sandbox Runner
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunCode}
              disabled={running || submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5F5F5] hover:bg-[#E5E7EB] border border-[#D4D4D4] text-[#171717] font-mono text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {running ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current text-emerald-600" />
                  Run Code
                </>
              )}
            </button>

            <button
              onClick={handleSubmit}
              disabled={submitting || running}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Submit Solution
                </>
              )}
            </button>
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="flex-1 min-h-[340px]">
          <Editor
            height="100%"
            language={monacoLang}
            theme="vs-dark"
            value={code}
            onChange={(val) => setCode(val || '')}
            onMount={handleEditorDidMount}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: 'JetBrains Mono, monospace',
              padding: { top: 20 },
              scrollBeyondLastLine: false,
            }}
          />
        </div>

        {/* Output Console Drawer */}
        <div className="bg-white border-t border-[#E5E7EB] shrink-0">
          <button
            type="button"
            onClick={() => setConsoleOpen((o) => !o)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-[#F5F5F5] transition-colors"
          >
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#171717]">
              <Terminal className="w-3.5 h-3.5 text-[#525252]" />
              <span>Test Output</span>
              {runResult && (
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-[10px] border ${
                    runResult.passed === runResult.total && runResult.total > 0
                      ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-700 border-amber-500/20'
                  }`}
                >
                  {runResult.passed}/{runResult.total} Passed
                </span>
              )}
              {runError && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] border bg-rose-500/10 text-rose-600 border-rose-500/20">
                  Error
                </span>
              )}
            </div>
            {consoleOpen ? (
              <ChevronDown className="w-4 h-4 text-[#737373]" />
            ) : (
              <ChevronUp className="w-4 h-4 text-[#737373]" />
            )}
          </button>

          {consoleOpen && (
            <div className="px-4 pb-4 max-h-56 overflow-y-auto border-t border-[#F0F0F0] pt-3">
              {running ? (
                <div className="flex items-center gap-2 text-xs font-mono text-[#737373] py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  Executing code in Piston sandbox...
                </div>
              ) : runError ? (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs font-mono text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{runError}</span>
                </div>
              ) : runResult ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {runResult.details.map((d, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border font-mono text-xs space-y-1 ${
                        d.passed
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50/70 border-rose-200 text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold">
                        {d.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        )}
                        <span>Case {idx + 1}: {d.passed ? 'Passed' : 'Failed'}</span>
                      </div>
                      {d.error ? (
                        <div className="text-[11px] text-rose-700 break-all">{d.error}</div>
                      ) : (
                        <div className="text-[11px] space-y-0.5 text-[#404040]">
                          <div>
                            Expected: <strong className="text-[#171717]">{d.expected}</strong>
                          </div>
                          <div>
                            Actual: <strong className={d.passed ? 'text-emerald-700' : 'text-rose-700'}>{d.actual}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs font-mono text-[#737373] py-3">
                  Click <strong>Run Code</strong> above to test your solution against the sample cases.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
