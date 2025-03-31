import { getTokens } from '../utils/strings';

const TokenSuggestions = ({ tokenSuggestions, text, updateText }) => {
  return (
    <div className="flex flex-row space-x-2">
      {tokenSuggestions.map((entry, index) => (
        <button
          className="px-4 py-2 rounded text-sm font-medium focus:outline-none focus:ring-2 my-2"
          key={index}
          onClick={() => {
            const textTokens = getTokens(text);
            const newText = textTokens.slice(0, -1).join(' ') + ' ' + entry.toUpperCase() + ' ';
            updateText(newText);
          }}
        >
          {entry.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default TokenSuggestions;
