import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export type GazeState =
  | 'center'
  | 'looking_left'
  | 'looking_right'
  | 'looking_up'
  | 'looking_down'
  | 'no_face'
  | 'multiple_faces';

export type VisionModelStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface VisionProctorSnapshot {
  modelStatus: VisionModelStatus;
  faceCount: number;
  gazeState: GazeState;
  suspicionLevel: 'low' | 'medium' | 'high';
  lookingAwayEvents: number;
  faceMissingEvents: number;
  multipleFacesEvents: number;
  lastEvent: string;
}

// Match the exact installed @mediapipe/tasks-vision package version (1.5.0)
const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

function getBlendshapeScore(
  categories: Array<{ categoryName: string; score: number }> | undefined,
  name: string
): number {
  if (!categories) return 0;
  return categories.find((c) => c.categoryName === name)?.score ?? 0;
}

// Key iris & eye-contour landmark indices from MediaPipe 478-point Face Landmarker
const LEFT_IRIS = [468, 469, 470, 471, 472];
const RIGHT_IRIS = [473, 474, 475, 476, 477];
const LEFT_EYE_RING = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_RING = [362, 385, 387, 263, 373, 380];

export function useVisionProctor(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  active: boolean,
  canvasRef?: React.RefObject<HTMLCanvasElement | null>
): VisionProctorSnapshot {
  const [modelStatus, setModelStatus] = useState<VisionModelStatus>('idle');
  const [faceCount, setFaceCount] = useState(0);
  const [gazeState, setGazeState] = useState<GazeState>('center');
  const [lookingAwayEvents, setLookingAwayEvents] = useState(0);
  const [faceMissingEvents, setFaceMissingEvents] = useState(0);
  const [multipleFacesEvents, setMultipleFacesEvents] = useState(0);
  const [lastEvent, setLastEvent] = useState('Initializing AI vision monitor...');

  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const issueStartRef = useRef<{ type: string; since: number } | null>(null);
  const countedForCurrentIssueRef = useRef(false);

  // Load MediaPipe Face Landmarker model when camera becomes active
  useEffect(() => {
    if (!active) {
      setModelStatus('idle');
      return;
    }

    let cancelled = false;

    async function loadModel() {
      setModelStatus('loading');
      setLastEvent('Loading MediaPipe Face & Eye AI...');
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
        if (cancelled) return;
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numFaces: 2,
          outputFaceBlendshapes: true,
        });
        if (cancelled) {
          landmarker.close();
          return;
        }
        landmarkerRef.current = landmarker;
        setModelStatus('ready');
        setLastEvent('AI eye & face tracking live');
      } catch (gpuErr) {
        try {
          const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
          if (cancelled) return;
          const landmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: MODEL_URL,
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            numFaces: 2,
            outputFaceBlendshapes: true,
          });
          if (cancelled) {
            landmarker.close();
            return;
          }
          landmarkerRef.current = landmarker;
          setModelStatus('ready');
          setLastEvent('AI eye & face tracking live (CPU)');
        } catch (cpuErr) {
          console.error('MediaPipe FaceLandmarker init error:', gpuErr, cpuErr);
          if (!cancelled) {
            setModelStatus('error');
            setLastEvent('Vision model failed to load');
          }
        }
      }
    }

    loadModel();

    return () => {
      cancelled = true;
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, [active]);

  // Run real-time inference every 250ms & draw live eye/face overlay on canvas
  useEffect(() => {
    if (!active || modelStatus !== 'ready') return;

    const SUSTAINED_MS = 2200;

    const recordSustainedIssue = (type: string, label: string, onCount: () => void) => {
      const now = Date.now();
      if (!issueStartRef.current || issueStartRef.current.type !== type) {
        issueStartRef.current = { type, since: now };
        countedForCurrentIssueRef.current = false;
        setLastEvent(label);
        return;
      }
      if (!countedForCurrentIssueRef.current && now - issueStartRef.current.since >= SUSTAINED_MS) {
        countedForCurrentIssueRef.current = true;
        onCount();
        setLastEvent(`${label} (flagged)`);
      }
    };

    const drawOverlay = (
      faces: Array<Array<{ x: number; y: number }>>,
      state: GazeState
    ) => {
      const canvas = canvasRef?.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const w = canvas.clientWidth || 208;
      const h = canvas.clientHeight || 112;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      if (!faces.length) return;

      const color =
        state === 'center'
          ? '#10b981'
          : state === 'multiple_faces' || state === 'no_face'
          ? '#ef4444'
          : '#f59e0b';

      for (const lm of faces) {
        // Compute tight bounding box for the detected face
        let minX = 1, maxX = 0, minY = 1, maxY = 0;
        for (const p of lm) {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
          minX * w,
          minY * h,
          Math.max((maxX - minX) * w, 8),
          Math.max((maxY - minY) * h, 8)
        );

        // Draw eye rings
        for (const ring of [LEFT_EYE_RING, RIGHT_EYE_RING]) {
          ctx.beginPath();
          ring.forEach((idx, i) => {
            const p = lm[idx];
            if (!p) return;
            if (i === 0) ctx.moveTo(p.x * w, p.y * h);
            else ctx.lineTo(p.x * w, p.y * h);
          });
          ctx.closePath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Draw live iris center dot
        for (const iris of [LEFT_IRIS, RIGHT_IRIS]) {
          const center = lm[iris[0]];
          if (!center) continue;
          ctx.beginPath();
          ctx.arc(center.x * w, center.y * h, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    };

    const intervalId = window.setInterval(() => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;
      if (!video || !landmarker || video.readyState < 2) return;

      let result;
      try {
        result = landmarker.detectForVideo(video, performance.now());
      } catch {
        return;
      }

      const faces = result.faceLandmarks || [];
      const detected = faces.length;
      setFaceCount(detected);

      if (detected === 0) {
        setGazeState('no_face');
        drawOverlay([], 'no_face');
        recordSustainedIssue('no_face', 'No face detected', () =>
          setFaceMissingEvents((c) => c + 1)
        );
        return;
      }

      if (detected > 1) {
        setGazeState('multiple_faces');
        drawOverlay(faces, 'multiple_faces');
        recordSustainedIssue('multiple_faces', `${detected} faces detected`, () =>
          setMultipleFacesEvents((c) => c + 1)
        );
        return;
      }

      const landmarks = faces[0];
      const blendshapes = result.faceBlendshapes?.[0]?.categories;

      // Head yaw estimate using nose tip vs cheek edges
      const noseX = landmarks[1]?.x ?? 0.5;
      const leftCheekX = landmarks[234]?.x ?? 0.2;
      const rightCheekX = landmarks[454]?.x ?? 0.8;
      const faceWidth = Math.max(Math.abs(rightCheekX - leftCheekX), 0.01);
      const yawRatio = (noseX - Math.min(leftCheekX, rightCheekX)) / faceWidth;

      // MediaPipe iris gaze blendshapes (0..1)
      const lookLeft =
        (getBlendshapeScore(blendshapes, 'eyeLookOutLeft') +
          getBlendshapeScore(blendshapes, 'eyeLookInRight')) /
        2;
      const lookRight =
        (getBlendshapeScore(blendshapes, 'eyeLookInLeft') +
          getBlendshapeScore(blendshapes, 'eyeLookOutRight')) /
        2;
      const lookDown =
        (getBlendshapeScore(blendshapes, 'eyeLookDownLeft') +
          getBlendshapeScore(blendshapes, 'eyeLookDownRight')) /
        2;
      const lookUp =
        (getBlendshapeScore(blendshapes, 'eyeLookUpLeft') +
          getBlendshapeScore(blendshapes, 'eyeLookUpRight')) /
        2;

      const EYE_THRESHOLD = 0.5;
      const HEAD_LEFT_THRESHOLD = 0.28;
      const HEAD_RIGHT_THRESHOLD = 0.72;

      let state: GazeState = 'center';
      let label = 'Focused on screen';

      if (yawRatio < HEAD_LEFT_THRESHOLD || lookRight > EYE_THRESHOLD) {
        state = 'looking_right';
        label = 'Looking away (right)';
      } else if (yawRatio > HEAD_RIGHT_THRESHOLD || lookLeft > EYE_THRESHOLD) {
        state = 'looking_left';
        label = 'Looking away (left)';
      } else if (lookDown > 0.62) {
        state = 'looking_down';
        label = 'Looking down';
      } else if (lookUp > 0.62) {
        state = 'looking_up';
        label = 'Looking up';
      }

      setGazeState(state);
      drawOverlay(faces, state);

      if (state === 'center') {
        issueStartRef.current = null;
        countedForCurrentIssueRef.current = false;
        setLastEvent('Focused on screen');
      } else {
        recordSustainedIssue('looking_away', label, () =>
          setLookingAwayEvents((c) => c + 1)
        );
      }
    }, 250);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [active, modelStatus, videoRef, canvasRef]);

  const totalFlags = lookingAwayEvents + faceMissingEvents + multipleFacesEvents;
  const suspicionLevel: 'low' | 'medium' | 'high' =
    totalFlags >= 4 || multipleFacesEvents >= 2
      ? 'high'
      : totalFlags >= 2 || multipleFacesEvents >= 1
      ? 'medium'
      : 'low';

  return {
    modelStatus,
    faceCount,
    gazeState,
    suspicionLevel,
    lookingAwayEvents,
    faceMissingEvents,
    multipleFacesEvents,
    lastEvent,
  };
}
