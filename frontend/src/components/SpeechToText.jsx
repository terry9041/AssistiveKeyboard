/*
This component is responsible for converting speech to text using the browser's native SpeechRecognition API or MediaRecorder API.
The component provides a button to start/stop recording audio from the user's microphone.

Sources:
- SpeechRecognition MDN docs: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- MediaRecorder MDN docs: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
- MediaStream Recording API: https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_Recording_API
*/

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchAudioTranscriptionFromWhisper } from '../utils/api';


// define speech recognition language settings
const language = 'en-US';
const isContiniousStream = false;
const interimResults = true;

const SpeechToText = ({ highContrast, updateText }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [featureSupportedInBrowser, setFeatureSupportedInBrowser] = useState(false);
  const transcriptRef = useRef('');
  const audioChunks = useRef([]);
  const recognitionObjectRef = useRef(null);

  const buildMediaStreamObject = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = async (event) => {
        const audioBlob = event.data;
        if (audioBlob.size > 0) {
          audioChunks.current.push(audioBlob);
        }
      };

      mediaRecorder.onstop = () => {
        if (audioChunks.current.length > 0) {
          // combine all audio chunks into a single blob and send to whisper endpoint
          const combinedAudioBlob = new Blob(audioChunks.current, { type: audioChunks.current[0].type });

          fetchAudioTranscriptionFromWhisper(combinedAudioBlob).then((transcriptionResult) => {
            if (transcriptionResult.length > 0) {
              updateText(transcriptionResult);
            }
          });

          audioChunks.current = [];
        }
      };

      return mediaRecorder;
    } catch (err) {
      console.error('Error occurred while trying to access the microphone', err);
      return null;
    }
  }, [updateText]);

  const buildSpeechRecognitionObject = useCallback(() => {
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
  }, [updateText]);

  const toggleRecording = () => {
    if (!recognitionObjectRef.current) return;

    if (isRecording) {
      recognitionObjectRef.current.stop();
    } else {
      if (recognitionObjectRef.current instanceof MediaRecorder) {
        recognitionObjectRef.current.start(250);
      } else {
        recognitionObjectRef.current.start();
      }
    }

    setIsRecording((prev) => !prev);
  };

  useEffect(() => {
    const getAudioObject = async () => {
      // fallback to native media recorder, if the SpeechRecognition API is not available in the browser of the user
      return buildSpeechRecognitionObject() ?? (await buildMediaStreamObject());
    };

    if (!recognitionObjectRef.current) {
      getAudioObject().then((audioObject) => {
        if (audioObject) {
          setFeatureSupportedInBrowser(true);
          recognitionObjectRef.current = audioObject;
        } else {
          setFeatureSupportedInBrowser(false);
        }
      });
    }
  }, [buildSpeechRecognitionObject, buildMediaStreamObject]);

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
