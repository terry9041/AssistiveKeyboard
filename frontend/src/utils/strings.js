export const getTokens = (text) => {
  const processedText = text.trim();
  return processedText.split(' ');
};

export const formatCategory = (name) => {
  return name.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};

export const capitalize = (target) => {
  const processedTarget = target.trim().replaceAll('_', ' ');
  return processedTarget.charAt(0).toUpperCase() + processedTarget.slice(1);
};
