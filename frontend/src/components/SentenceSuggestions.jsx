import { useState, useEffect } from 'react';
import { getTokens } from '../utils/strings';

const SentenceSuggestions = ({ text }) => {
  const [sentenceSuggestions, setSentenceSuggestions] = useState([]);

  useEffect(() => {
    const textTokens = getTokens(text);
    if (textTokens.length < 3) return;
  }, [text]);

  return (
    <>
      <h2>Sentence suggestions:</h2>
      <div className="flex flex-col overflow-y-scroll"></div>
    </>
  );
};

export default SentenceSuggestions;
