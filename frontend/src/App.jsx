import KeyboardOutput from './components/KeyboardOutput';
import KeyboardGroups from './components/KeyboardGroups';
import SentenceSuggestions from './components/SentenceSuggestions';
import { formatCategory, getTokens } from './utils/strings';
import './App.css';
import { useCallback, useRef, useEffect, useState } from 'react';
import { CARE_CATEGORIES, MAXIMUM_TOKEN_SUGGESTIONS } from './utils/constants';
import { fetchSentenceSuggestions, fetchTokenSuggestions } from './utils/api';
import { Toaster } from 'react-hot-toast';
import SpeechToText from './components/SpeechToText';
import ToggleWebGazer from './components/ToggleWebGazer'

const App = () => {
  const [text, setText] = useState('');
  const [medicalTokens, setMedicalTokens] = useState([]); 
  const [selectedCareCategory, setSelectedCareCategory] = useState('general');
  const [highContrast, setHighContrast] = useState(false);
  const [sentenceSuggestions, setSentenceSuggestions] = useState([]);
  const [sentenceSuggestionsLoading, setSentenceSuggestionsLoading] = useState(false);
  const [tokenSuggestions, setTokenSuggestions] = useState([]);

  const dwellTime = 500; //in milliseconds
  const gazeStartTimeRef = useRef(null);
  const currentTargetRef = useRef(null);
  const gazeActivatedRef = useRef(false);

  useEffect(() => {
    if (text.length === 0) {
      setSentenceSuggestions([]);
      setTokenSuggestions([]);
      setMedicalTokens([]);
      return;
    }

    const textTokens = getTokens(text);
    const lastToken = textTokens[textTokens.length - 1].trim();

    let active = true;
    setSentenceSuggestionsLoading(true);
    const sentenceSuggestionTimer = setTimeout(() => {
      fetchSentenceSuggestions(text, selectedCareCategory)
        .then((suggestions) => {
          if (active && suggestions) {
            setSentenceSuggestions(suggestions);
          }
        })
        .catch(() => {
          if (active) {
            setSentenceSuggestions([]);
          }
        })
        .finally(() => {
          if (active) {
            setSentenceSuggestionsLoading(false);
          }
        });
    }, 600);

    if (lastToken.length > 0) {
      fetchTokenSuggestions(lastToken, MAXIMUM_TOKEN_SUGGESTIONS).then((suggestions) => {
        if (suggestions) {
          setTokenSuggestions(suggestions);
        }
      });
    }

    return () => {
      active = false;
      clearTimeout(sentenceSuggestionTimer);
    };
  }, [selectedCareCategory, text]);

  //TODO: create a toggle eye tracking button and a callibration step
  const handleGaze = useCallback((gaze) => {
    if (!Number.isFinite(gaze?.x) || !Number.isFinite(gaze?.y)) {
      return;
    }

    const buttons = Array.from(document.querySelectorAll('button'));
    const target = buttons.find((button) => {
      if (button.disabled) {
        return false;
      }

      const rect = button.getBoundingClientRect();
      return gaze.x >= rect.left && gaze.x <= rect.right && gaze.y >= rect.top && gaze.y <= rect.bottom;
    });

    buttons.forEach((button) => button.classList.toggle('gaze-hover', button === target));

    if (!target) {
      currentTargetRef.current = null;
      gazeStartTimeRef.current = null;
      gazeActivatedRef.current = false;
      return;
    }

    if (currentTargetRef.current !== target) {
      currentTargetRef.current = target;
      gazeStartTimeRef.current = Date.now();
      gazeActivatedRef.current = false;
      return;
    }

    if (!gazeActivatedRef.current && Date.now() - gazeStartTimeRef.current >= dwellTime) {
      gazeActivatedRef.current = true;
      target.click();
    }
  }, []);

  return (
    <div className={`flex flex-col h-screen ${highContrast ? 'high-contrast' : ''}`}>
      <Toaster />
      <div className="flex space-x-2 justify-end p-2 bg-gray-100">
        <ToggleWebGazer onGaze={handleGaze}/>
        <button
          onClick={() => setHighContrast((prev) => !prev)}
          className={`px-4 py-2 rounded ${
            highContrast
              ? 'bg-yellow-400 text-black font-bold !dark:bg-white'
              : 'bg-gray-800 text-black !dark:bg-white'
          }`}
        >
          {highContrast ? 'Disable' : 'Enable'} High Contrast
        </button>
        <SpeechToText updateText={(newText) => setText(newText)} updateMedicalTokens={newMedicalTokens => setMedicalTokens(newMedicalTokens)} />
      </div>

      <KeyboardOutput text={text} highContrast={highContrast} medicalTokens={medicalTokens} />

      <div
        className={`flex flex-row border-4 ${
          highContrast ? 'border-black bg-black dark:bg-black' : 'border-gray-400 bg-gray-200'
        } h-3/5`}
      >
        <div className="w-2/3 flex flex-col p-6">
          <div className="flex flex-col space-y-2">
            <label
              className={`font-semibold ${highContrast ? '  text-white dark:text-white' : 'text-gray-700'}`}
            >
              Select Care Category:
            </label>
            <div className="flex flex-wrap gap-2">
              {CARE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCareCategory(category)}
                  className={`px-4 py-2 rounded text-sm font-medium focus:outline-none focus:ring-2 ${
                    selectedCareCategory === category
                      ? 'bg-blue-600 text-blue-600 font-bold !border-lg !border-blue-600'
                      : 'bg-gray-100'
                  }`}
                  aria-pressed={selectedCareCategory === category}
                >
                  {formatCategory(category)}
                </button>
              ))}
            </div>
          </div>

          <KeyboardGroups
            tokenSuggestions={tokenSuggestions}
            text={text}
            updateText={(newText) => setText(newText)}
            highContrast={highContrast}
          />
        </div>

        <SentenceSuggestions
          highContrast={highContrast}
          sentenceSuggestions={sentenceSuggestions}
          updateText={(newText) => setText(newText)}
          loading={sentenceSuggestionsLoading}
        />
      </div>
    </div>
  );
};

export default App;
