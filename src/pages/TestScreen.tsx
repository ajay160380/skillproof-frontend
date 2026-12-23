import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Camera,
  CameraOff,
  Monitor,
  MonitorOff,
  Maximize2,
  Minimize2,
  Eye,
  AlertTriangle,
  Users,
  CheckCircle2,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import { api } from '../services/api';
import { useVisionProctor } from '../hooks/useVisionProctor';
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

  // Anti-Cheat state (client-reported signals)
  const [tabSwitches, setTabSwitches] = useState(0);
  const [copyPasteAttempts, setCopyPasteAttempts] = useState(0);
  const [briefingAccepted, setBriefingAccepted] = useState(false);
  const tabSwitchesRef = useRef(0);

  // Strict monitor requirements: Camera + Screen Share + Fullscreen
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [screenActive, setScreenActive] = useState(false);
  const [screenSurface, setScreenSurface] = useState<string>('none');
  const [screenStops, setScreenStops] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [fullscreenExits, setFullscreenExits] = useState(0);

  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Free, client-side Google MediaPipe Face & Eye-Gaze AI model (with live canvas overlay)
  const vision = useVisionProctor(videoRef, cameraActive, canvasRef);

  const allRequirementsMet = cameraActive && screenActive && isFullscreen;

  const stopAllMedia = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    setCameraActive(false);
    setScreenActive(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera API unavailable in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      cameraStreamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setCameraActive(false);
        cameraStreamRef.current = null;
        toast.error('Camera turned off — assessment paused until restored.');
      });
      toast.success('Camera enabled — AI eye & face model loading.');
    } catch {
      setCameraError('Camera permission denied.');
      toast.error('Camera access is required to take this assessment.');
    }
  }, []);

  const startScreenMonitor = useCallback(async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      toast.error('Screen share API is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = stream;
      setScreenActive(true);
      const track = stream.getVideoTracks()[0];
      const surface = (track?.getSettings?.() as any)?.displaySurface || 'unknown';
      setScreenSurface(surface);
      if (surface !== 'monitor' && surface !== 'unknown') {
        toast('Please share your Entire Screen for complete monitoring.', { icon: '🖥️' });
      } else {
        toast.success('Full screen monitor enabled.');
      }
      track?.addEventListener('ended', () => {
        setScreenActive(false);
        setScreenSurface('none');
        setScreenStops((c) => c + 1);
        screenStreamRef.current = null;
        toast.error('Screen sharing stopped — assessment paused until restored.');
      });
    } catch {
      toast.error('Screen sharing is required to start the assessment.');
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      setIsFullscreen(true);
    } catch {
      toast.error('Could not enter fullscreen. Please allow fullscreen in your browser.');
    }
  }, []);

  // Track fullscreen changes strictly
  useEffect(() => {
    const onFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (!fs && briefingAccepted) {
        setFullscreenExits((c) => c + 1);
        toast.error('Fullscreen exited — assessment paused! Re-enter fullscreen to continue.');
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [briefingAccepted]);

  // Attach camera stream whenever video element mounts
  useEffect(() => {
    if (cameraActive && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [cameraActive, briefingAccepted]);

  // Clean up media on unmount
  useEffect(() => {
    return () => stopAllMedia();
  }, [stopAllMedia]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && briefingAccepted) {
        setTabSwitches((prev) => {
          const newCount = prev + 1;
          tabSwitchesRef.current = newCount;
          toast.error(`Warning: Tab switch detected (${newCount}). Repeated violations lead to permanent ban.`);
          return newCount;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [briefingAccepted]);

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

    const flags = {
      tab_switches: tabSwitchesRef.current,
      copy_paste_attempts: copyPasteAttempts,
      camera_enabled: cameraActive,
      screen_monitor_enabled: screenActive,
      screen_surface: screenSurface,
      screen_share_stops: screenStops,
      fullscreen_exits: fullscreenExits,
      ai_vision_model: 'mediapipe-face-landmarker-1.5.0',
      ai_vision_status: vision.modelStatus,
      ai_vision_risk_level: vision.suspicionLevel,
      looking_away_events: vision.lookingAwayEvents,
      face_missing_events: vision.faceMissingEvents,
      multiple_faces_events: vision.multipleFacesEvents,
    };

    let finalPayload = payload;
    if (payload instanceof FormData) {
      payload.append('cheating_flags', JSON.stringify(flags));
    } else {
      finalPayload = {
        ...payload,
        cheating_flags: flags,
      };
    }

    while (retries > 0 && !success) {
      try {
        const config = { timeout: 90000 };
        await api.post(`/assessments/${id}/submit/`, finalPayload, config);
        success = true;
        stopAllMedia();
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
          await new Promise((res) => setTimeout(res, 3000));
        }
      }
    }
    setSubmitting(false);
  };

  const handleBeginAssessment = () => {
    if (!allRequirementsMet) {
      toast.error('Enable Camera, Screen Share, and Fullscreen to unlock the assessment.');
      return;
    }
    setBriefingAccepted(true);
  };

  const handleAntiCheatAction = (e: React.ClipboardEvent | React.MouseEvent, action: string) => {
    e.preventDefault();
    setCopyPasteAttempts((prev) => prev + 1);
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
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-[#171717] text-white font-mono text-xs uppercase tracking-widest hover:opacity-80 transition-colors rounded-md"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const testType = attempt.test.test_type;
  const sessionLocked = briefingAccepted && !allRequirementsMet;

  return (
    <div className="flex-1 flex flex-col bg-[#F5F5F5] text-[#171717]">
      <header className="px-6 py-3.5 border-b border-[#E5E7EB] bg-white flex flex-wrap justify-between items-center gap-3">
        <div className="font-mono text-xs uppercase tracking-widest text-[#737373]">
          Active Session: <span className="text-[#171717] font-bold">{attempt.test.title}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase px-3 py-1.5 rounded-full border font-bold ${
              cameraActive
                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}
          >
            {cameraActive ? <Camera className="w-3.5 h-3.5" /> : <CameraOff className="w-3.5 h-3.5" />}
            {cameraActive ? 'Camera On' : 'Camera Off'}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase px-3 py-1.5 rounded-full border font-bold ${
              screenActive
                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}
          >
            {screenActive ? <Monitor className="w-3.5 h-3.5" /> : <MonitorOff className="w-3.5 h-3.5" />}
            {screenActive ? 'Screen Shared' : 'No Screen Share'}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase px-3 py-1.5 rounded-full border font-bold ${
              isFullscreen
                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'Fullscreen' : 'Exit FS'}
          </span>
        </div>
      </header>

      {!briefingAccepted ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-[#F5F5F5]">
          <div className="max-w-xl w-full bg-white border border-[#E5E7EB] rounded-2xl p-8 shadow-xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#171717] text-white flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-sans text-xl font-bold text-[#171717] tracking-tight">
                  Mandatory Proctoring Setup
                </h2>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
                  All 3 checks are required to unlock the test
                </p>
              </div>
            </div>

            {/* Clean, Zero-Fluff Permanent Ban Disclaimer */}
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-rose-950 space-y-1">
                <p className="font-mono font-bold uppercase tracking-wider text-rose-700">
                  Fairness & Integrity Policy
                </p>
                <p>
                  This assessment is monitored using your <strong>camera</strong>, <strong>screen share</strong>, and <strong>fullscreen mode</strong>.
                  Any cheating attempt — including external assistance, multiple people in frame, tab switching, or bypassing monitoring — will result in{' '}
                  <strong>permanent account suspension and badge revocation</strong>.
                </p>
                <p className="text-[11px] text-rose-800/80">
                  Camera processing happens privately inside your browser. No video is recorded or uploaded.
                </p>
              </div>
            </div>

            {/* Required 3-Step Hardware & Fullscreen Checklist */}
            <div className="space-y-2.5">
              {/* Step 1: Camera + MediaPipe AI */}
              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  cameraActive ? 'bg-emerald-50/70 border-emerald-200' : 'bg-[#F9F9F9] border-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {cameraActive ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Camera className="w-5 h-5 text-[#525252] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-sans text-sm font-bold text-[#171717]">
                      1. Webcam & AI Eye/Face Tracking
                    </div>
                    <div className="font-mono text-[10px] text-[#737373] truncate">
                      {cameraActive
                        ? vision.modelStatus === 'ready'
                          ? 'MediaPipe Face Landmarker active locally'
                          : vision.modelStatus === 'error'
                          ? 'Model failed to load — camera stream active'
                          : 'Loading MediaPipe AI model...'
                        : 'Required — runs locally in your browser (MediaPipe)'}
                    </div>
                  </div>
                </div>
                {!cameraActive && (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#262626] text-white font-mono text-[10px] font-bold uppercase tracking-wider shrink-0"
                  >
                    Enable Camera
                  </button>
                )}
              </div>

              {/* Step 2: Screen Share */}
              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  screenActive ? 'bg-emerald-50/70 border-emerald-200' : 'bg-[#F9F9F9] border-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {screenActive ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Monitor className="w-5 h-5 text-[#525252] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-sans text-sm font-bold text-[#171717]">
                      2. Full Screen Share Monitor
                    </div>
                    <div className="font-mono text-[10px] text-[#737373] truncate">
                      {screenActive
                        ? `Active (${screenSurface === 'monitor' ? 'Entire Screen' : screenSurface})`
                        : 'Required — please choose "Entire Screen"'}
                    </div>
                  </div>
                </div>
                {!screenActive && (
                  <button
                    type="button"
                    onClick={startScreenMonitor}
                    className="px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#262626] text-white font-mono text-[10px] font-bold uppercase tracking-wider shrink-0"
                  >
                    Share Screen
                  </button>
                )}
              </div>

              {/* Step 3: Fullscreen Mode */}
              <div
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  isFullscreen ? 'bg-emerald-50/70 border-emerald-200' : 'bg-[#F9F9F9] border-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isFullscreen ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <Maximize2 className="w-5 h-5 text-[#525252] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-sans text-sm font-bold text-[#171717]">
                      3. Locked Fullscreen Mode
                    </div>
                    <div className="font-mono text-[10px] text-[#737373] truncate">
                      {isFullscreen
                        ? 'Fullscreen locked — pressing Esc pauses the test'
                        : 'Required — test cannot start outside fullscreen'}
                    </div>
                  </div>
                </div>
                {!isFullscreen && (
                  <button
                    type="button"
                    onClick={enterFullscreen}
                    className="px-3.5 py-2 rounded-lg bg-[#171717] hover:bg-[#262626] text-white font-mono text-[10px] font-bold uppercase tracking-wider shrink-0"
                  >
                    Enter Fullscreen
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#E5E7EB]">
              <button
                onClick={() => {
                  stopAllMedia();
                  navigate('/dashboard');
                }}
                className="px-5 py-2.5 rounded-xl border border-[#E5E7EB] font-mono text-xs uppercase tracking-wider text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBeginAssessment}
                disabled={!allRequirementsMet}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-sm disabled:bg-[#E5E7EB] disabled:text-[#A3A3A3] disabled:cursor-not-allowed"
              >
                {allRequirementsMet ? 'I Agree — Begin Assessment' : 'Complete All 3 Checks First'}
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
            <div className="absolute inset-0 bg-white/90 z-50 flex flex-col items-center justify-center">
              <Loader text="Submitting securely, this may take a moment..." size="lg" />
            </div>
          )}

          {/* Hard-lock Pause Overlay if user exits Fullscreen, Screen Share, or Camera mid-test */}
          {sessionLocked && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6">
              <div className="max-w-md w-full bg-white rounded-2xl p-6 border border-rose-200 shadow-2xl space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="font-sans text-xl font-bold text-[#171717]">Assessment Paused</h3>
                <p className="text-xs text-[#525252] leading-relaxed">
                  You must keep <strong>Camera</strong>, <strong>Screen Share</strong>, and{' '}
                  <strong>Fullscreen Mode</strong> active throughout the test. Repeated exits may result
                  in a <strong>permanent account ban</strong>.
                </p>
                <div className="flex flex-col gap-2 pt-2">
                  {!cameraActive && (
                    <button
                      onClick={startCamera}
                      className="w-full py-2.5 rounded-xl bg-[#171717] text-white font-mono text-xs font-bold uppercase tracking-wider"
                    >
                      Re-enable Camera
                    </button>
                  )}
                  {!screenActive && (
                    <button
                      onClick={startScreenMonitor}
                      className="w-full py-2.5 rounded-xl bg-[#171717] text-white font-mono text-xs font-bold uppercase tracking-wider"
                    >
                      Re-share Entire Screen
                    </button>
                  )}
                  {!isFullscreen && (
                    <button
                      onClick={enterFullscreen}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider"
                    >
                      Re-enter Fullscreen
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {testType === 'coding' ? (
            <CodingTest
              testId={id!}
              testData={attempt.test}
              assignedQuestion={attempt.assigned_question}
              onSubmit={handleSubmit}
            />
          ) : testType === 'practical' ? (
            <PracticalTest testId={id!} testData={attempt.test} onSubmit={handleSubmit} />
          ) : (
            <CommunicationTest testId={id!} testData={attempt.test} onSubmit={handleSubmit} />
          )}

          {/* Client-side Webcam Preview + LIVE MediaPipe Face/Iris Tracking Overlay */}
          <div className="fixed bottom-4 right-4 z-40 w-52 bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xl">
            <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-[#E5E7EB] bg-white">
              <span className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#171717]">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    !cameraActive
                      ? 'bg-rose-500'
                      : vision.suspicionLevel === 'high'
                      ? 'bg-rose-500 animate-pulse'
                      : vision.gazeState === 'center' && vision.faceCount === 1
                      ? 'bg-emerald-500 animate-pulse'
                      : 'bg-amber-500 animate-pulse'
                  }`}
                />
                {cameraActive ? 'AI Vision Live' : 'Camera Off'}
              </span>
              <span className="font-mono text-[8px] uppercase text-[#737373]">MediaPipe</span>
            </div>

            <div className="relative w-full h-28 bg-[#171717]">
              {cameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover -scale-x-100"
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full pointer-events-none -scale-x-100"
                  />
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#F5F5F5] text-center p-2">
                  <CameraOff className="w-4 h-4 text-[#737373] mb-1" />
                  <span className="font-mono text-[9px] text-[#737373]">
                    {cameraError || 'Camera required'}
                  </span>
                </div>
              )}
            </div>

            <div className="px-2.5 py-2 bg-white border-t border-[#F0F0F0] space-y-1.5">
              <div className="flex items-center gap-1 font-mono text-[9px] text-[#525252] truncate">
                {vision.gazeState === 'multiple_faces' ? (
                  <Users className="w-3 h-3 text-rose-500 shrink-0" />
                ) : vision.gazeState !== 'center' && cameraActive ? (
                  <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                ) : (
                  <Eye className="w-3 h-3 text-emerald-600 shrink-0" />
                )}
                <span className="truncate">{vision.lastEvent}</span>
              </div>
              {cameraActive && vision.modelStatus === 'ready' && (
                <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-wider pt-0.5">
                  <span className="text-[#737373]">
                    Look:{' '}
                    <strong className={vision.lookingAwayEvents > 0 ? 'text-amber-600' : 'text-[#171717]'}>
                      {vision.lookingAwayEvents}
                    </strong>
                    {' · '}No:{' '}
                    <strong className={vision.faceMissingEvents > 0 ? 'text-rose-600' : 'text-[#171717]'}>
                      {vision.faceMissingEvents}
                    </strong>
                    {' · '}Multi:{' '}
                    <strong className={vision.multipleFacesEvents > 0 ? 'text-rose-600' : 'text-[#171717]'}>
                      {vision.multipleFacesEvents}
                    </strong>
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      vision.suspicionLevel === 'high'
                        ? 'bg-rose-100 text-rose-700'
                        : vision.suspicionLevel === 'medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {vision.suspicionLevel}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
