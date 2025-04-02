import { useState, useEffect } from 'react';
import useWebGazer from '../hooks/eyetracker';
import WebGazerCallibration from './WebGazerCallibration';

const ToggleWebGazer = ({ highContrast, onGaze }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    // const isCallibrated = localStorage.getItem('isCallibrated') !== 'false';
    // if (isCallibrated && isTracking) {
    //   setIsCalibrating(true);
    //   localStorage.setItem('isCallibrated', 'false');
    // }
    if (isTracking) {
        setShowInstructions(true);
      }
    else {
        setShowInstructions(false);
    }
  }, [isTracking]);

  useWebGazer(onGaze, isTracking && !isCalibrating && !showInstructions);

  const toggleTracking = () => {
    setIsTracking((prev) => !prev);
  };

  const handleStartCalibration = () => {
    setShowInstructions(false);
    setIsCalibrating(true);
  };

  const handleCalibrationComplete = () => {
    setIsCalibrating(false);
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
                <li>Red dots will appear on your screen.</li>
                <li>Please click on each dot while looking directly at it.</li>
                <li>You need to click on each one <strong>3 times</strong>.</li>
                <li>This helps calibrate the eye tracker to your gaze accurately.</li>
                </ol>
            </div>
            <button
              onClick={handleStartCalibration}
              className="mt-4 px-4 py-2 bg-blue-600 text-black rounded-lg hover:bg-blue-700 transition"
            >
              OK, Got it!
            </button>
          </div>
        </div>
      )}
      
      {isCalibrating && <WebGazerCallibration onComplete={handleCalibrationComplete} />}
      <button
        onClick={toggleTracking}
        className={`bg-white text-black px-4 py-2 rounded `}
      >
        {isTracking ? 'Stop Eye Tracking' : 'Start Eye Tracking'}
      </button>
    </>
  );
};

export default ToggleWebGazer;
