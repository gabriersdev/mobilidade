import {useCallback, useState} from "react";

import {HISTORY_LIMITS, STORAGE_KEYS} from "@/resources/constants.js";

function readSearchHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY));
    return Array.isArray(raw) ? raw.map((term) => ({name: term})) : [];
  } catch {
    return [];
  }
}

export const useSearchHistory = () => {
  const [searchHistory, setSearchHistory] = useState(readSearchHistory);

  const addSearchTerm = useCallback((term) => {
    if (!term) return;
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY));
      const history = Array.isArray(raw) ? raw : [];
      if (!history.includes(term)) {
        const newHistory = [term, ...history].slice(0, HISTORY_LIMITS.SEARCH);
        localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(newHistory));
        setSearchHistory(newHistory.map((t) => ({name: t})));
      }
    } catch {
      setSearchHistory((prev) => [{name: term}, ...prev].slice(0, HISTORY_LIMITS.SEARCH));
    }
  }, []);

  return {searchHistory, addSearchTerm};
};
