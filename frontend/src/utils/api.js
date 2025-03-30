import { BACKEND_API_URL } from './constants';

export const fetchAutocorrections = async (text) => {
  const params = new URLSearchParams({ text });
  const res = await fetch(`${BACKEND_API_URL}/autocorrections?${params.toString()}`);

  if (!res.ok) throw new Error('Failed to fetch autocorrections');
  const { data } = await res.json();
  return data;
};

export const fetchSentenceSuggestions = async (sentence, careCategory) => {
  const res = await fetch(`${BACKEND_API_URL}/autosuggestions/sentences`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sentence, care_category: careCategory }),
  });

  if (!res.ok) throw new Error('Failed to fetch sentence suggestions');
  const { data } = await res.json();
  return data;
};

export const fetchTokenSuggestions = async (currentToken, totalSimilarTokens) => {
  const res = await fetch(`${BACKEND_API_URL}/autosuggestions/tokens`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ current_token: currentToken, total_similar_tokens: totalSimilarTokens }),
  });

  if (!res.ok) throw new Error('Failed to fetch token suggestions');
  const { data } = await res.json();
  return data;
};

export const fetchCommonPhrases = async () => {
  const res = await fetch(`${BACKEND_API_URL}/autosuggestions/common-phrases`);

  if (!res.ok) throw new Error('Failed to fetch common phrases');
  const { data } = await res.json();
  return data;
};
