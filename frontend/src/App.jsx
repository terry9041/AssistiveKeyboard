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

  useEffect(() => {
    fetchCommonPhrases().then((data) => {
      if (data) {
        setCommonCareCategoryPhrases(data);
      }
    });
  }, []);

  return (
    <div className="flex flex-col h-screen">
      {/* Display input text */}
      <KeyboardOutput text={text} />

      {/* Keyboard section */}
      <div className="flex flex-row border-4 border-indigo-600 bg-gray-200 h-3/5">
        {/* Left section - Keyboard (2/3 width) */}
        <div className="w-2/3 flex flex-col p-6">
          <div className="flex flex-row space-x-2">
            <label className="mt-0.5 font-semibold text-black">Select Care Category:</label>
            <select
              value={selectedCareCategory}
              onChange={(e) => setSelectedCareCategory(e.target.value)}
              className="border px-2 py-1 rounded text-black"
            >
              {Object.keys(commonCareCategoryPhrases).map((category) => (
                <option key={category} value={category}>
                  {capitalize(category)}
                </option>
              ))}
            </select>
          </div>

          <KeyboardGroups text={text} updateText={(newText) => setText(newText)} />
        </div>

        {/* Right section - Empty (1/3 width) */}
        <div className="w-1/3">
          <SentenceSuggestions text={text} />
        </div>
      </div>
    </div>
  );
};

export default App;
