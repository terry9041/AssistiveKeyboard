import { useRef, useState } from 'react';

/*
Reference MDN docs: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
*/

const language = 'en-US';
const isContiniousStream = false;
const interimResults = true;

const SpeechToText = ({ highContrast, updateText }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [featureSupportedInBrowser, setFeatureSupportedInBrowser] = useState(true);
  const transcriptRef = useRef('');
  const recognitionObjectRef = useRef(null);

  const buildRecognitionObject = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech recognition not available in this browser');
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = isContiniousStream;
    recognition.interimResults = interimResults;
    recognition.lang = language;

    recognition.onresult = (event) => {
      const extractedSpeech = event.results[0][0].transcript.toUpperCase();
      const patientMessageOutputInput = document.getElementById('patient-message-output');
      if (patientMessageOutputInput) {
        patientMessageOutputInput.value = extractedSpeech;
        transcriptRef.current = extractedSpeech;
      }
    };

    recognition.onerror = () => {
      console.error('Speech recognition error');
      setIsRecording(false);
    };

    recognition.onspeechend = () => {
      recognition.stop();
      setIsRecording(false);

      if (transcriptRef.current.length > 0) {
        updateText(transcriptRef.current);
      }
    };

    return recognition;
  };

  const toggleRecording = () => {
    if (!recognitionObjectRef.current) {
      const object = buildRecognitionObject();
      recognitionObjectRef.current = buildRecognitionObject();

      if (!object) {
        setFeatureSupportedInBrowser(false);
      }
    }

    if (!recognitionObjectRef.current) return;

    if (isRecording) {
      recognitionObjectRef.current.stop();
    } else {
      recognitionObjectRef.current.start();
    }

    setIsRecording((prev) => !prev);
  };

  if (!featureSupportedInBrowser) {
    return null;
  }

  return (
    <button
      onClick={toggleRecording}
      className={`px-4 py-2 rounded ${
        highContrast ? 'bg-yellow-400 text-white font-bold' : 'bg-gray-800 text-white'
      }`}
    >
      {isRecording ? 'Stop Recording' : 'Start Recording'}
    </button>
  );
};

export default SpeechToText;
