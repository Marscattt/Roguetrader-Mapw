(() => {
  "use strict";

  const STORAGE_KEY = "koronus-favorites-v1";
  let favorites = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(stored)) favorites = new Set(stored.filter((key) => typeof key === "string"));
  } catch {
    favorites = new Set();
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
    } catch {
      // Favorites remain available for the current session when storage is unavailable.
    }
    window.dispatchEvent(new CustomEvent("koronus:favorites-changed"));
  }

  window.KoronusFavorites = {
    has: (key) => favorites.has(key),
    toggle: (key) => {
      if (!key) return false;
      if (favorites.has(key)) favorites.delete(key);
      else favorites.add(key);
      persist();
      return favorites.has(key);
    },
    all: () => [...favorites],
  };
})();
