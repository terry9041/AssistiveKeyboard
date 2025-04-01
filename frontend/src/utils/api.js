/*
This file contains helper functions for sending HTTP requests to the backend server of our project.

Sources:
- https://axios-http.com/docs/intro -> the library we use for sending HTTP requests, as a better abstraction of the fetch API
- https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch -> the fetch API documentation from MDN
- https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream -> the ReadableStream API documentation from MDN
- https://medium.com/@david.richards.tech/sse-server-sent-events-using-a-post-request-without-eventsource-1c0bd6f14425 -> medium article for capturing streams of response data
*/

import { BACKEND_API_URL } from './constants';
import axios from 'axios';

const backendApi = axios.create({
  baseURL: BACKEND_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchAudioTranscriptionFromWhisper = async (combinedAudioBlob) => {
  try {
    const url = `${BACKEND_API_URL}/transcribe`;
    const response = await fetch(url, {
      method: 'POST',
      body: combinedAudioBlob,
      headers: {
        'Content-Type': combinedAudioBlob.type,
      },
    });

    if (!response.ok || !response.body) {
      throw new Error(`Bad response: ${response.status}`);
    }

    const transcriptionTokens = [];
    const possibleMedicalTokens = new Set();
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    const patientOutputInput = document.getElementById('patient-message-output');

    while (true) {
      const { done, value: currentTranscriptionChunk } = await reader.read();
      if (done) break;

      try {
        const { text, medical_tokens } = JSON.parse(currentTranscriptionChunk);

        const cleanedText = text.trim().toUpperCase().replaceAll('\n', '');
        if (patientOutputInput) {
          patientOutputInput.value = cleanedText;
        }

        transcriptionTokens.push(cleanedText);
        medical_tokens.forEach((token) => possibleMedicalTokens.add(token.toUpperCase()));
      } catch (error) {
        console.error('Error parsing transcription chunk:', error);
      }
    }

    return {
      text: transcriptionTokens.join(' '),
      medicalTokens: [...possibleMedicalTokens],
    }
  } catch (err) {
    console.error('API error:', err);
    return {
      text: '',
      medicalTokens: [],
    }
  }
};

export const fetchMedicalTokens = async (text) => {
  try {
    const response = await backendApi.post('autosuggestions/medical', { text });
    return response?.data?.data?.medical_tokens || [];
  } catch (err) {
    console.error('API error:', err);
    return [];
  }
}

export const fetchSentenceSuggestions = async (sentence, careCategory) => {
  try {
    const response = await backendApi.post('/autosuggestions/sentences', {
      care_category: careCategory,
      sentence,
    });
    return response?.data?.data?.suggestions || [];
  } catch (error) {
    console.error('API error:', error);
    return [];
  }
};

export const fetchTokenSuggestions = async (currentToken, totalSimilarTokens) => {
  try {
    const response = await backendApi.post('/autosuggestions/tokens', {
      current_token: currentToken,
      total_similar_tokens: totalSimilarTokens,
    });
    return response?.data?.data?.suggestions || [];
  } catch (error) {
    console.error('API error:', error);
    return [];
  }
};
