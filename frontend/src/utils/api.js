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
        'Content-Type': 'text/event-stream',
      },
    });


    if (!response.ok || !response.body) {
      throw new Error(`Bad response: ${response.status}`);
    }

    // reference for parsing response like this: https://medium.com/@david.richards.tech/sse-server-sent-events-using-a-post-request-without-eventsource-1c0bd6f14425
    const transcriptionTokens = [];
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    
    const patientOutputInput = document.getElementById('patient-message-output');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const cleanedValue = value.trim().toUpperCase().slice(5, ).replaceAll("\n", "");
      patientOutputInput.value = cleanedValue;

      transcriptionTokens.push(cleanedValue);
    }
    
    return transcriptionTokens.join('');
  } catch (err) {
    console.error('API error:', err);
    return '';
  }
};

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
