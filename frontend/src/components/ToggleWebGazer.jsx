/**
 * This component toggles eye-tracking and manages instructions for use of eyetracker.
 *  */ 

import { useState } from 'react';
import useWebGazer from '../hooks/eyetracker';
import WebGazerCallibration from './WebGazerCallibration';

const ToggleWebGazer = ({ onGaze }) => {
  const [trackingState, setTrackingState] = useState('idle');
  const [showInstructions, setShowInstructions] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isTracking = trackingState !== 'idle';
  const isCalibrating = trackingState === 'calibrating';

  useWebGazer({
    enabled: isTracking,
    onGaze: trackingState === 'tracking' ? onGaze : undefined,
    onReady: () => setTrackingState('calibrating'),
    onError: (error) => {
      console.error('WebGazer failed to start:', error);
      const isTimeout = error instanceof Error && error.message.includes('timed out');
      setErrorMessage(
        isTimeout
          ? 'Camera video did not become ready. Retry in Chrome or Edge and confirm camera access for localhost.'
          : 'Unable to start eye tracking. Check camera permission and try again.',
      );
      setTrackingState('idle');
    },
  });

  // Initial part of tracking flow
  // Start flow if not in any part of flow, if we are then stop everything
  const toggleInstructions = () => {
    if (isTracking || showInstructions) {
      setShowInstructions(false);
      setTrackingState('idle');
    } else {
      setErrorMessage('');
      setShowInstructions(true);
    }
  };

  // Handler for when instructions are confirmed
  // Starts callibration and tracking
  const handleStartCalibration = () => {
    setShowInstructions(false);
    setTrackingState('starting');
  };


  // Called for after callibration is done
  const handleCalibrationComplete = () => {
    setTrackingState('tracking');
  };

  return (
    <>
      {/* Instruction Modal */}
      {showInstructions && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6 text-center space-y-4">
            <h2 className="text-xl font-bold">Eye Tracking Calibration</h2>
            <div className="text-gray-700 space-y-2">
                <p>Please read the following before turning on the camera:</p>
                <ol className="list-decimal list-inside space-y-1">
                <li>Make sure you are in a well lit area</li>
                <li>Red dots will appear on your screen.</li>
                <li>Please click on each dot while looking directly at it.</li>
                <li>You need to click on each one <strong>3 times</strong>.</li>
                <li>This helps calibrate the eye tracker to your gaze accurately.</li>
                </ol>
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleInstructions}
                className="px-4 py-2 text-black rounded-lg bg-gray-200 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartCalibration}
                className="px-4 py-2 bg-blue-600 text-black rounded-lg hover:bg-blue-700 transition"
              >
                OK, Got it!
              </button>
            </div>
          </div>
        </div>
      )}
      
      {isCalibrating && <WebGazerCallibration onComplete={handleCalibrationComplete} />}
      <div className="flex flex-col items-end gap-1">
        <button
          onClick={toggleInstructions}
          className="bg-white text-black px-4 py-2 rounded"
        >
          {isTracking ? 'Stop Eye Tracking' : 'Start Eye Tracking'}
        </button>
        {trackingState === 'starting' && (
          <span className="text-sm text-gray-700" role="status">Starting camera…</span>
        )}
        {errorMessage && (
          <span className="max-w-64 text-right text-sm text-red-700" role="alert">{errorMessage}</span>
        )}
      </div>
    </>
  );
};

export default ToggleWebGazer;
