/**
 * This component manages the calibration process for the eye tracker.
 *  */

import { useState } from 'react';


//Predefined calibration points that we can change whenver
const calibrationPoints = [
  { x: '6%', y: '25%' },
  { x: '50%', y: '5%' },
  { x: '95%', y: '5%' },
  { x: '5%', y: '50%' },
  { x: '50%', y: '50%' },
  { x: '95%', y: '50%' },
  { x: '10%', y: '95%' },
  { x: '50%', y: '95%' },
  { x: '95%', y: '95%' },
];

const WebGazerCallibration = ({ onComplete }) => {
  const [currentPointIndex, setCurrentPointIndex] = useState(0);
  const [clickCount, setClickCount] = useState(0);
  const maxClicksPerPoint = 3;

  // Handles user click on a calibration dot
  // moves to next position after 3 succesful clicks
  const handleClick = (e) => {
    const x = e.clientX;
    const y = e.clientY;

    if (window.webgazer) {
      window.webgazer.recordScreenPosition(x, y, 'click');
    }

    const nextCount = clickCount + 1;
    if (nextCount >= maxClicksPerPoint) {
      if (currentPointIndex + 1 >= calibrationPoints.length) {
        onComplete();
      } else {
        setCurrentPointIndex((prev) => prev + 1);
        setClickCount(0);
      }
    } else {
      setClickCount(nextCount);
    }
  };

  // Get the current dot position
  const { x, y } = calibrationPoints[currentPointIndex];

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black opacity-90 z-1">
      <div
        className="w-5 h-5 rounded-full bg-yellow-500 outline-white outline-2 cursor-pointer absolute z-2"
        style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
        onClick={handleClick}
      />
      
      <div className="absolute top-12 w-full flex justify-center px-4 z-1">
        <div className="bg-black/60 text-white text-lg font-semibold px-4 py-2 rounded-lg shadow-md backdrop-blur-md">
          Click the yellow dots to calibrate ({clickCount}/{maxClicksPerPoint})
        </div>
      </div>
    </div>
  );
  
};

export default WebGazerCallibration;

