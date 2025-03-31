import { KEY_GROUPS } from '../utils/constants';
import { useState } from 'react';
import TokenSuggestions from './TokenSuggestions';

const KeyboardGroup = ({ group, handleClick, highContrast }) => {
  return (
    <button
      key={group}
      onClick={handleClick}
      className={`!p-5 !text-xl rounded-lg shadow-md w-full ${
        highContrast
          ? 'bg-white border-2 border-black text-black dark:text-white hover:bg-yellow-400 active:bg-yellow-500'
          : 'bg-white border border-gray-400 text-black dark:text-white hover:bg-gray-300 active:bg-gray-400'
      }`}
    >
      {group
        .replace(/([A-Z])/g, ' $1')
        .trim()
        .toUpperCase()}
    </button>
  );
};

const Key = ({ keyCharacter, handleKeyPress, highContrast }) => {
  return (
    <button
      key={keyCharacter}
      onClick={() => handleKeyPress(keyCharacter)}
      className={`p-12 !text-xl rounded-lg shadow-md transform transition-all duration-100 
        active:scale-95 focus:outline-none ${
          highContrast
            ? 'bg-white border-2 border-black text-black dark:text-white hover:bg-yellow-400 active:bg-yellow-500 focus:ring-2 focus:ring-black'
            : 'bg-white border border-gray-400 hover:bg-gray-300 active:bg-gray-400 focus:ring-2 focus:ring-blue-500 text-black dark:text-white'
        }`}
    >
      {keyCharacter}
    </button>
  );
};

const KeyboardGroups = ({ tokenSuggestions, text, updateText, highContrast }) => {
  const [selectedGroup, setSelectedGroup] = useState(null);

  const handleKeyPress = (key) => {
    let newText = '';

    if (key === 'SPACE') {
      newText = text + ' ';
    } else if (key === 'BACK') {
      newText = text.slice(0, -1);
    } else {
      newText = text + key;
    }

    updateText(newText);

    // Automatically go back to group selection after pressing a key
    if (key !== 'SPACE' && key !== 'BACK') {
      setSelectedGroup(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-2 p-4">
      <div className="h-4/5 flex flex-col justify-center items-center">
        {!selectedGroup ? (
          // Group selection screen
          <div className="grid grid-cols-2 gap-4 w-full">
            {Object.keys(KEY_GROUPS).map((group) => (
              <KeyboardGroup
                key={group}
                group={group}
                handleClick={() => setSelectedGroup(group)}
                highContrast={highContrast}
              />
            ))}
          </div>
        ) : (
          // Key selection within a group
          <div className="flex flex-col w-full">
            <TokenSuggestions
              text={text}
              tokenSuggestions={tokenSuggestions}
              updateText={updateText}
            />
            <div className="grid grid-cols-4 gap-6 w-full mb-4">
              {[...KEY_GROUPS[selectedGroup]].map((key) => (
                <Key
                  key={key}
                  keyCharacter={key}
                  handleKeyPress={handleKeyPress}
                  highContrast={highContrast}
                />
              ))}
            </div>
            {/* Back button to return to group selection */}
            <button
              onClick={() => setSelectedGroup(null)}
              className="p-8 text-3xl bg-gray-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-gray-600 active:bg-gray-700 w-full"
            >
              Back
            </button>
          </div>
        )}
      </div>

      {/* Space and Backspace Buttons */}
      <div className="h-1/5 flex justify-center gap-6 mt-2">
        <button
          onClick={() => handleKeyPress('SPACE')}
          className="p-8 text-2xl bg-gray-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-gray-600 active:bg-gray-700 w-1/2"
        >
          SPACE
        </button>
        <button
          onClick={() => handleKeyPress('BACK')}
          className="p-8 text-2xl bg-red-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-red-600 active:bg-red-700 w-1/2"
        >
          BACKSPACE
        </button>
        <button
          onClick={() => updateText('')}
          className="p-8 text-2xl bg-red-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-red-600 active:bg-red-700 w-1/2"
        >
          CLEAR
        </button>
      </div>
    </div>
  );
};

export default KeyboardGroups;
