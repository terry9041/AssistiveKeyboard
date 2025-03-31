import { BACKEND_API_URL } from './constants';
import axios from 'axios';

const backendApi = axios.create({
  baseURL: BACKEND_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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
