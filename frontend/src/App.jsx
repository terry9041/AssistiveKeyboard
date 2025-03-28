import { useState } from "react";
import "./App.css";
import useWebGazer from "./hooks/eyetracker";
import { useRef, useEffect } from "react";

export default function InteractiveKeyboard() {
  const [text, setText] = useState("");
  const [selectedGroup, setSelectedGroup] = useState(null);

  const dwellTime = 500; //in milliseconds
  const gazeStartTimeRef = useRef(null);
  const currentTargetRef = useRef(null);

  const keyGroups = {
    QWERTYUIOP: "QWERTYUIOP",
    ASDFGHJKL: "ASDFGHJKL",
    ZXCVBNM: "ZXCVBNM",
    numbers: "1234567890",
    punctuation: "!@#$%^&,.?",
  };

  const handleKeyPress = (key) => {
    if (key === "SPACE") {
      setText((prev) => prev + " ");
    } else if (key === "BACK") {
      setText((prev) => prev.slice(0, -1));
    } else {
      setText((prev) => prev + key);
    }
    // Automatically go back to group selection after pressing a key
    if (key !== "SPACE" && key !== "BACK") setSelectedGroup(null);
  };

  //TODO: create a toggle eye tracking button and a callibration step
  useWebGazer((gaze) => {
      const buttons = document.querySelectorAll("button");

      for (const btn of buttons) {
        const rect = btn.getBoundingClientRect();
        const { x, y } = gaze;

        const inBounds =
          x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

        if (inBounds) {
          btn.classList.add("gaze-hover");
          if (currentTargetRef.current !== btn) {
            currentTargetRef.current = btn;
            gazeStartTimeRef.current = Date.now();
          } else if (Date.now() - gazeStartTimeRef.current > dwellTime) {
            btn.click();
            gazeStartTimeRef.current = null;
            currentTargetRef.current = null;
          }
          return;
        } else {
          btn.classList.remove("gaze-hover");
        }
      }
    currentTargetRef.current = null;
    gazeStartTimeRef.current = null;
  }); 

  return (
    <div className="flex flex-col h-screen">
      {/* Display input text */}
      <div className="flex-1 bg-gray-100 flex items-center justify-center">
        <div className="flex flex-col space-y-2 w-4/5">
          <h1 className="text-gray-700 font-semibold mb-2">Typed Message</h1>
          <input
            type="text"
            value={text}
            readOnly
            className="text-black border border-gray-300 rounded-lg p-6 w-full h-24 text-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            placeholder="Enter text here"
          />
        </div>
      </div>

      {/* Keyboard section */}
      <div className="flex flex-row border-4 border-indigo-600 bg-gray-200 h-3/5">
        {/* Left section - Keyboard (2/3 width) */}
        <div className="w-2/3 flex flex-col p-6">
          <div className="h-4/5 flex flex-col justify-center items-center">
            {!selectedGroup ? (
              // Group selection screen
              <div className="grid grid-cols-2 gap-4 w-full">
                {Object.keys(keyGroups).map((group) => (
                  <button
                    key={group}
                    onClick={() => setSelectedGroup(group)}
                    className="!p-5 !text-xl bg-white border border-gray-400 rounded-lg shadow-md hover:bg-gray-300 active:bg-gray-400 w-full"
                  >
                    {group
                      .replace(/([A-Z])/g, " $1")
                      .trim()
                      .toUpperCase()}
                  </button>
                ))}
              </div>
            ) : (
              // Key selection within a group
              <div className="flex flex-col w-full">
                <div className="grid grid-cols-4 gap-6 w-full mb-4">
                  {[...keyGroups[selectedGroup]].map((key) => (
                    <button
                      key={key}
                      onClick={() => handleKeyPress(key)}
                      className="p-12 !text-xl bg-white border border-gray-400 rounded-lg shadow-md hover:bg-gray-300 active:bg-gray-400 flex items-center justify-center"
                    >
                      {key}
                    </button>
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
          <div className="h-1/5 flex justify-center gap-6">
            <button
              onClick={() => handleKeyPress("SPACE")}
              className="p-8 text-2xl bg-gray-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-gray-600 active:bg-gray-700 w-1/2"
            >
              Space
            </button>
            <button
              onClick={() => handleKeyPress("BACK")}
              className="p-8 text-2xl bg-red-500 text-gray border border-gray-400 rounded-lg shadow-md hover:bg-red-600 active:bg-red-700 w-1/2"
            >
              Backspace
            </button>
          </div>
        </div>

        {/* Right section - Empty (1/3 width) */}
        <div className="w-1/3">
          <h1 className="text-black">AI GENERATED PROMPTS WILL GO HERE</h1>
        </div>
      </div>
    </div>
  );
}
