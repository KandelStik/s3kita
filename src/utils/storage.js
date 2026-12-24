export const loadFromStorage = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);

    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    return fallback;
  }
};

export const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
};
