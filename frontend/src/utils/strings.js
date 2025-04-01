/*
This file contains utility functions for string manipulation.

getTokens: This function takes a string and returns an array of tokens. A token is a word separated by a space.
formatCategory: This function takes a string and returns a prettified version of it that is appropriate for rendering on UI 
*/

export const getTokens = (text) => {
  const processedText = text.trim();
  return processedText.split(' ');
};

export const formatCategory = (name) => {
  return name.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};
