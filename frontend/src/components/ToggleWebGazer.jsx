import { useState, useEffect } from 'react';
import useWebGazer from '../hooks/eyetracker';
import WebGazerCallibration from './WebGazerCallibration';

const ToggleWebGazer = ({ highContrast, onGaze }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);

  useEffect(() => {
    // const isCallibrated = localStorage.getItem('isCallibrated') !== 'false';
    // if (isCallibrated && isTracking) {
    //   setIsCalibrating(true);
    //   localStorage.setItem('isCallibrated', 'false');
    // }
    if (isTracking) {
        setIsCalibrating(true);
      }
  }, [isTracking]);

  useWebGazer(onGaze, isTracking && !isCalibrating);

  const toggleTracking = () => {
    setIsTracking((prev) => !prev);
  };

  const handleCalibrationComplete = () => {
    setIsCalibrating(false);
  };

  return (
    <>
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
