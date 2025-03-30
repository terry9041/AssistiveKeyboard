import { useEffect, useState } from 'react';
import './App.css';
import KeyboardOutput from './components/KeyboardOutput';
import KeyboardGroups from './components/KeyboardGroups';
import SentenceSuggestions from './components/SentenceSuggestions';
import { fetchCommonPhrases } from './utils/api';
import { capitalize } from './utils/strings';
import axios from 'axios'; // or use fetch if you prefer

const App = () => {
  const [text, setText] = useState('');
  const [selectedCareCategory, setSelectedCareCategory] = useState('general');
  const [commonCareCategoryPhrases, setCommonCareCategoryPhrases] = useState([]);
  const [highContrast, setHighContrast] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (!text) return;

    const sendTextToAPI = async () => {
      try {
        const response = await axios.post(
          'http://127.0.0.1:8000/autosuggestions/sentences',
          {
            care_category: selectedCareCategory,
            sentence: text,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        setSuggestions(response?.data?.data?.suggestions || []); // 👈 Save to state
      } catch (error) {
        console.error('API error:', error);
      }
    };

    sendTextToAPI();
    console.warn('suggestions', suggestions);
  }, [text]);

  function formatCategory(name) {
    return name.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  }
  const careCategories = [
    'general',
    'geriatrics',
    'pediatrics',
    'intensive_care',
    'oncology',
    'palliative_care',
    'neurology',
    'rehabilitation',
    'mental_health',
    'emergency',
    'obstetrics',
  ];

  return (
    <div className={`flex flex-col h-screen ${highContrast ? 'high-contrast' : ''}`}>
      <div className="flex justify-end p-2 bg-gray-100">
        <button
          onClick={() => setHighContrast((prev) => !prev)}
          className={`px-4 py-2 rounded ${
            highContrast ? 'bg-yellow-400 text-white font-bold' : 'bg-gray-800 text-white'
          }`}
        >
          {highContrast ? 'Disable' : 'Enable'} High Contrast
        </button>
      </div>

      <KeyboardOutput text={text} highContrast={highContrast} />

      <div
        className={`flex flex-row border-4 ${
          highContrast ? 'border-black bg-white' : 'border-gray-400 bg-gray-200'
        } h-3/5`}
      >
        <div className="w-2/3 flex flex-col p-6">
          <div className="flex flex-col space-y-2">
            <label className={`font-semibold ${highContrast ? 'text-black' : 'text-gray-700'}`}>
              Select Care Category:
            </label>
            <div className="flex flex-wrap gap-2">
              {careCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCareCategory(category)}
                  className={`px-4 py-2 rounded text-sm font-medium focus:outline-none focus:ring-2 ${
                    selectedCareCategory === category
                      ? 'bg-blue-600 text-blue-600 font-bold !border-lg !border-blue-600'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                  aria-pressed={selectedCareCategory === category}
                >
                  {formatCategory(category)}
                </button>
              ))}
            </div>
          </div>

          <KeyboardGroups
            text={text}
            updateText={(newText) => setText(newText)}
            highContrast={highContrast}
          />
        </div>

        <div className="w-1/3 mx-auto space-y-2 border-l-2 border-gray-300 p-4 my-6">
          <label className={`font-semibold ${highContrast ? 'text-black' : 'text-gray-700'}`}>
            Sentence suggestions:
          </label>
          <div className="flex flex-col p-6">
            {suggestions.map((entry, index) => (
              <button
                className="px-4 py-2 rounded text-sm font-medium focus:outline-none focus:ring-2 my-2"
                key={index}
                onClick={() => setText(entry.toUpperCase())}
              >
                {entry.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
