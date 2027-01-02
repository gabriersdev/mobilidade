import {useEffect, useRef, useState} from "react";

import {STORAGE_KEYS} from "@/resources/constants.js";

const DEFAULT_LIVE_CONFIG = {
  // TODO - implementar agrupamento de informações de partida: SE a linha FOR A MESMA, agrupar em uma única linha as informações e incidência de partida
  // groupInfos: false,
  warningSound: true,
  showSomeDepartureStart: false,
  showAdditionalInfo: true,
  showSingleLine: false,
};

export const useLiveConfigs = () => {
  const [configs, setConfigs] = useState(() => {
    try {
      const savedConfigs = localStorage.getItem(STORAGE_KEYS.LIVE_CONFIGS);
      if (savedConfigs) {
        return {...DEFAULT_LIVE_CONFIG, ...JSON.parse(savedConfigs)};
      }
    } catch (error) {
      console.error("Error reading configs from localStorage", error);
    }
    return DEFAULT_LIVE_CONFIG;
  });

  const labelsConfigs = useRef({
    // groupInfos: "Agrupar informações de partida",
    warningSound: "Aviso sonoro",
    showSomeDepartureStart: "Exibir apenas partidas",
    showAdditionalInfo: "Exibir informações extras",
    showSingleLine: "Exibir em linha única",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LIVE_CONFIGS, JSON.stringify(configs));
    } catch (error) {
      console.error("Error saving configs to localStorage", error);
    }
  }, [configs]);

  return {configs, setConfigs, labelsConfigs};
};
