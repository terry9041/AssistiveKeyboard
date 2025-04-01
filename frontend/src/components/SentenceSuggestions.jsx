import { OrbitProgress } from 'react-loading-indicators';

const SentenceSuggestions = ({ sentenceSuggestions, highContrast, updateText, loading }) => {
  return (
    <div className="w-1/3 mx-auto space-y-2 border-l-2 border-gray-300 p-4 my-6 overflow-y-scroll">
      <label
        className={`font-semibold   ${highContrast ? 'text-white dark:text-white' : 'text-gray-700'}`}
      >
        Sentence suggestions:
      </label>
      <hr className="border-gray-700 dark:border-white mt-3" />
      <div className="flex flex-col p-6">
        {loading ? (
          <OrbitProgress color="red" size="small" />
        ) : (
          sentenceSuggestions.map((entry, index) => (
            <button
              className="px-4 py-2 rounded text-sm font-medium focus:outline-none focus:ring-2 my-2"
              key={index}
              onClick={() => updateText(entry.toUpperCase())}
            >
              {entry.toUpperCase()}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default SentenceSuggestions;
