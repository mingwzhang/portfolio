// Remembered until the tab is closed. Where storage is blocked, nothing is remembered.
export const recall = (key) => {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

export const remember = (key, value) => {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Storage is blocked.
  }
};
