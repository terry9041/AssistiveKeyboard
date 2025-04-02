/*
This component is responsible for converting speech to text using the browser's native SpeechRecognition API or MediaRecorder API.
The component provides a button to start/stop recording audio from the user's microphone.

Sources:
- SpeechRecognition MDN docs: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- MediaRecorder MDN docs: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
- MediaStream Recording API: https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_Recording_API
*/

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchAudioTranscriptionFromWhisper, fetchMedicalTokens } from '../utils/api';
import {
  IS_SPEECH_CONTINIOUS,
  IS_SPEECH_INTERIM_RESULTS,
  MAXIMUM_WHISPER_AUDIO_TRACK_LENGTH_SECONDS,
  SPEECH_CAPTURE_POLLING_INTERVAL_MS,
  SPEECH_LANGUAGE,
} from '../utils/constants';

const SpeechToText = ({ updateText, updateMedicalTokens }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [featureSupportedInBrowser, setFeatureSupportedInBrowser] = useState(false);
  const transcriptRef = useRef('');
  const audioChunks = useRef([]);
  const recognitionObjectRef = useRef(null);

  const buildMediaRecorder = useCallback(async () => {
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
          const combinedAudioBlob = new Blob(audioChunks.current, {
            type: audioChunks.current[0].type,
          });

          // call whisper api endpoint, and see the mic output being streamed and updating the output box at the top of the page
          fetchAudioTranscriptionFromWhisper(combinedAudioBlob).then((transcriptionResult) => {
            const { text, medicalTokens } = transcriptionResult
            if (text.length > 0) {
              // trigger state update, which causes dependency effect  to retrigger in App component to refetch sentence suggestions
              updateText(text);
              updateMedicalTokens(medicalTokens);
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
  }, [updateText, updateMedicalTokens]);

  const buildSpeechRecognitionObject = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech recognition not available in this browser');
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = IS_SPEECH_CONTINIOUS;
    recognition.interimResults = IS_SPEECH_INTERIM_RESULTS;
    recognition.lang = SPEECH_LANGUAGE;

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
        fetchMedicalTokens(transcriptRef.current).then(medicalTokens => {
          const cleanedMedicalTokens = medicalTokens.map(token => token.toUpperCase());
          updateMedicalTokens(cleanedMedicalTokens);
        });
      }
    };

    return recognition;
  }, [updateText, updateMedicalTokens]);

  const toggleRecording = () => {
    if (!recognitionObjectRef.current) return;

    if (isRecording) {
      recognitionObjectRef.current.stop();
    } else {
      // the behaviour of MediaRecorder + sending to our server has a different pipeline, hence the class instance check on the ref object
      if (recognitionObjectRef.current instanceof MediaRecorder) {
        // poll every 250ms for audio data from the user's input device and store blob data
        recognitionObjectRef.current.start(SPEECH_CAPTURE_POLLING_INTERVAL_MS);

        // since this audio data gets sent to the server, a very long recording imposes more compute time on Whisper model running on server, hence slowing down the app
        setTimeout(() => {
          if (recognitionObjectRef.current.state === 'recording') {
            recognitionObjectRef.current.stop();
            setIsRecording(false);
          }
        }, MAXIMUM_WHISPER_AUDIO_TRACK_LENGTH_SECONDS * 1000); // keep the length within 10,000ms
      } else {
        recognitionObjectRef.current.start();
      }
    }

    setIsRecording((prev) => !prev);
  };

  useEffect(() => {
    const getAudioObject = async () => {
      // fallback to native media recorder, if the SpeechRecognition API is not available in the browser of the user
      return buildSpeechRecognitionObject() ?? (await buildMediaRecorder());
    };

    // load the audio capture object if the ref's current value is still null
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
  }, [buildSpeechRecognitionObject, buildMediaRecorder]);

  if (!featureSupportedInBrowser) {
    return null;
  }

  return (
    <button
      onClick={toggleRecording}
      className={`bg-white text-black px-4 py-2 rounded `}
    >
      {isRecording ? 'Stop Recording Speech' : 'Start Recording Speech'}
    </button>
  );
};

export default SpeechToText;
