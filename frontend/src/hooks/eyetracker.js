/**
 * This hook integrates WebGazer for eye-tracking. 
 * It manages starting, stopping, and cleanup of tracking.
 * 
 * Sources:
 * - https://webgazer.cs.brown.edu/
 * - https://github.com/brownhci/WebGazer
 *  */ 

import { useEffect, useRef } from 'react';
import webgazer from 'webgazer';

const WEBGAZER_MEDIAPIPE_ASSET_URL =
  import.meta.env.VITE_WEBGAZER_MEDIAPIPE_ASSET_URL ??
  '/mediapipe/face_mesh';

export default function useWebGazer({ enabled, onGaze, onReady, onError }) {
  const gazeListenerRef = useRef(onGaze);
  const readyHandlerRef = useRef(onReady);
  const errorHandlerRef = useRef(onError);

  useEffect(() => {
    gazeListenerRef.current = onGaze;
    readyHandlerRef.current = onReady;
    errorHandlerRef.current = onError;
  }, [onError, onGaze, onReady]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;
    let readinessTimer;
    let startupFailed = false;

    const reportStartupError = (error) => {
      if (cancelled || startupFailed) {
        return;
      }

      startupFailed = true;
      clearTimeout(readinessTimer);
      errorHandlerRef.current?.(error);
    };

    const startTracking = () => {
      try {
        webgazer.params.faceMeshSolutionPath = WEBGAZER_MEDIAPIPE_ASSET_URL;

        const startupPromise = webgazer
          .setGazeListener((data) => gazeListenerRef.current?.(data))
          .showVideoPreview(true)
          .showPredictionPoints(false)
          .begin(reportStartupError);

        startupPromise.catch(reportStartupError);

        const startedAt = Date.now();
        const waitUntilReady = () => {
          if (cancelled || startupFailed) {
            return;
          }

          if (webgazer.isReady()) {
            readyHandlerRef.current?.();
            return;
          }

          if (Date.now() - startedAt > 15000) {
            reportStartupError(new Error('WebGazer camera startup timed out.'));
            return;
          }

          readinessTimer = setTimeout(waitUntilReady, 100);
        };

        waitUntilReady();
      } catch (error) {
        reportStartupError(error);
      }
    };

    startTracking();

    return () => {
      cancelled = true;
      clearTimeout(readinessTimer);
      try {
        webgazer.clearGazeListener();
        if (document.getElementById('webgazerVideoContainer')) {
          webgazer.end();
        }
      } catch (err) {
        console.warn('WebGazer cleanup failed:', err);
      }
    };
  }, [enabled]);
}
