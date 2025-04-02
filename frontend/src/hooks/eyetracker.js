/**
 * This hook integrates WebGazer for eye-tracking. 
 * It manages starting, stopping, and cleanup of tracking.
 * 
 * Sources:
 * - https://webgazer.cs.brown.edu/
 * - https://github.com/brownhci/WebGazer
 *  */ 

import { useEffect } from 'react';

export default function useWebGazer(onGaze, isTracking) {
  useEffect(() => {
    // Wait until WebGazer is available
    if (!window.webgazer || !isTracking) {
      console.warn('WebGazer not loaded.');
      return;
    }
    // window.webgazer.clearData();
    // localStorage.removeItem('webgazerGlobalData');
    // localStorage.removeItem('webgazerGlobalRegressionData');
    
    // Begin tracking
    window.webgazer
      .setGazeListener((data) => {
        if (data && onGaze) {
          onGaze(data);
          console.log(data);
        }
      })
      .begin()
      .then(() => {
        console.log('WebGazer started');
      })
      .catch((err) => {
        console.error('WebGazer failed to start:', err);
      });

    // Safe cleanup to stop tracking and clear listeners
    return () => {
      try {
        window.webgazer?.clearGazeListener();
        if (window.webgazer?.end) {
          window.webgazer.end();
        }
      } catch (err) {
        console.warn('WebGazer cleanup failed:', err);
      }
    };
  }, [onGaze, isTracking]);
}
