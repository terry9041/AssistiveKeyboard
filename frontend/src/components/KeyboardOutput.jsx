import toast from 'react-hot-toast';
import CopyIcon from '../assets/copy.svg';
import OutputPreviewModal from './OutputPreviewModal';

const KeyboardOutput = ({ text, medicalTokens }) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Text copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy text with the following error:', err);
    }
  };

  return (
    <div className="flex-1 bg-gray-100 flex items-center justify-center">
      <div className="flex flex-col space-y-2 w-4/5 relative">
        <h1 className="text-gray-700 font-semibold mb-8">Typed Message</h1>
        <div className="relative">
          <input
            id="patient-message-output"
            type="text"
            value={text}
            readOnly
            className="text-black hover:cursor-default border border-gray-300 rounded-lg p-6 w-full h-24 text-2xl focus:outline-none bg-white pr-14"
            placeholder="Patient's message will appear here"
          />
          <button
            onClick={handleCopy}
            className="absolute top-1/2 right-4 transform -translate-y-1/2 p-2 !bg-white hover:bg-gray-200 rounded-lg"
            aria-label="Copy to clipboard"
          >
            <img src={CopyIcon} alt="Copy" className="w-6 h-6 bg-white" />
          </button>
        </div>
        <OutputPreviewModal text={text} medicalTokens={medicalTokens} />
      </div>
    </div>
  );
};

export default KeyboardOutput;
