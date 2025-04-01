import { useState } from 'react';
import useWebGazer from '../hooks/eyetracker';

const ToggleWebGazer = ({ highContrast, onGaze }) => {
  const [isTracking, setIsTracking] = useState(false);

  useWebGazer(onGaze, isTracking);

  const toggleTracking = () => {
    setIsTracking((prev) => !prev);
  };

  return (
    <button
      onClick={toggleTracking}
      className={`bg-white text-black px-4 py-2 rounded `}
    >
      {isTracking ? 'Stop Eye Tracking' : 'Start Eye Tracking'}
    </button>
  );
};

export default ToggleWebGazer;
