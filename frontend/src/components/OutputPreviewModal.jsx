/*
This component provides a full view of the patient's output text, along with possible medical phrases/tokens in their communication
Its a full modal popup that takes up the entire screen

Sources:
- https://reactcommunity.org/react-modal/ -> official documentation for react-modal libray
*/

import { useState } from 'react';
import ReactModal from 'react-modal';

const OutputPreviewModal = ({ text, medicalTokens }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button className="p-8 text-2xl bg-gray-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-gray-600 active:bg-gray-700 w-1/2" onClick={() => setIsOpen(true)}>Preview full output</button>
      <ReactModal
        isOpen={isOpen}
        onRequestClose={() => setIsOpen(false)}
        contentLabel="Full patient output preview"
      >
        <p className="font-bold">{text}</p>
        <p>Medical keywords: {medicalTokens.length > 0 ? medicalTokens.join(', ') : 'None found'}</p>
      </ReactModal>
    </div>
  );
};

export default OutputPreviewModal;
