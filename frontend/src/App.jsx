import { useEffect, useState } from 'react';
import './App.css';
import KeyboardOutput from './components/KeyboardOutput';
import KeyboardGroups from './components/KeyboardGroups';
import SentenceSuggestions from './components/SentenceSuggestions';
import { fetchCommonPhrases } from './utils/api';
import { capitalize } from './utils/strings';

const App = () => {
  const [text, setText] = useState('');
  const [selectedCareCategory, setSelectedCareCategory] = useState('general');
  const [commonCareCategoryPhrases, setCommonCareCategoryPhrases] = useState([]);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    fetchCommonPhrases().then((data) => {
      if (data) {
        setCommonCareCategoryPhrases(data);
      }
    });
  }, []);

  return (
    <div className={`flex flex-col h-screen ${highContrast ? 'high-contrast' : ''}`}>
      <div className="flex justify-end p-2 bg-gray-100">
        <button 
          onClick={() => setHighContrast(prev => !prev)} 
          className={`px-4 py-2 rounded ${
            highContrast 
              ? 'bg-yellow-400 text-white font-bold' 
              : 'bg-gray-800 text-white'
          }`}
        >
          {highContrast ? 'Disable' : 'Enable'} High Contrast
        </button>
      </div>

      <KeyboardOutput text={text} highContrast={highContrast} />

      <div className={`flex flex-row border-4 ${
        highContrast 
          ? 'border-black bg-white' 
          : 'border-indigo-600 bg-gray-200'
      } h-3/5`}>
        <div className="w-2/3 flex flex-col p-6">
          <div className="flex flex-row space-x-2">
            <label className={`mt-0.5 font-semibold ${
              highContrast ? 'text-black' : 'text-gray-700'
            }`}>
              Select Care Category:
            </label>
            <select
              value={selectedCareCategory}
              onChange={(e) => setSelectedCareCategory(e.target.value)}
              className={`border px-2 py-1 rounded ${
                highContrast 
                  ? 'border-black bg-white text-black' 
                  : 'border-gray-300 text-gray-700'
              }`}
            >
              {Object.keys(commonCareCategoryPhrases).map((category) => (
                <option key={category} value={category}>
                  {capitalize(category)}
                </option>
              ))}
            </select>
          </div>

          <KeyboardGroups 
            text={text} 
            updateText={(newText) => setText(newText)} 
            highContrast={highContrast}
          />
        </div>

        <div className="w-1/3">
          <SentenceSuggestions text={text} highContrast={highContrast} />
        </div>
      </div>
    </div>
  );
};

export default App;
