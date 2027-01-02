import {useCallback, useEffect, useMemo, useState} from "react";
import PropTypes from "prop-types";

import {STORAGE_KEYS} from "@/resources/constants.js";
import {ThemeContext} from "./theme-context-obj.js";

const SUPPORTED_THEMES = ["default", "light", "dark"];

function resolveInitialTheme() {
  if (!("localStorage" in window)) {
    console.log("Navegador não suporta localStorage");
    return "light";
  }

  try {
    const ls = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONFIGS));
    if (ls && ls.theme && SUPPORTED_THEMES.includes(ls.theme)) {
      return ls.theme;
    }

    const prefersDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = prefersDarkMode ? "dark" : "light";
    localStorage.setItem(STORAGE_KEYS.CONFIGS, JSON.stringify({...(ls || {}), theme: initialTheme}));
    return initialTheme;
  } catch (error) {
    console.log(error.message);
    return "light";
  }
}

export const ThemeProvider = ({children}) => {
  const [theme, setTheme] = useState(resolveInitialTheme);

  useEffect(() => {
    document.querySelector("html").dataset.bsTheme = theme;
  }, [theme]);

  const handleTheme = useCallback((themeParam) => {
    if (!SUPPORTED_THEMES.includes(themeParam)) {
      throw new Error(`Theme "${themeParam}" is not supported`);
    }

    if ("localStorage" in window) {
      try {
        const ls = JSON.parse(localStorage.getItem(STORAGE_KEYS.CONFIGS));
        localStorage.setItem(
          STORAGE_KEYS.CONFIGS,
          JSON.stringify(ls ? {...ls, theme: themeParam} : {theme: themeParam})
        );
        setTheme(themeParam);
        document.querySelector("html").dataset.bsTheme = themeParam;
      } catch (error) {
        console.log(error.message);
      }
    }
  }, []);

  const contextValue = useMemo(() => ({theme, handleTheme}), [theme, handleTheme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};


