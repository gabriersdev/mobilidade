import {HISTORY_LIMITS, STORAGE_KEYS} from "@/resources/constants.js";

export const STATUS_OPTIONS = [
  ["", "Todos os Status"],
  ["Em atividade", "Em atividade"],
  ["Em manutenção", "Em manutenção"],
  ["Desativado", "Desativado"],
  ["Substituído", "Substituído"],
];

export const CONSERVATION_STATE_OPTIONS = [
  ["", "Todos os Estados"],
  ["Excelente", "Excelente"],
  ["Bom", "Bom"],
  ["Regular", "Regular"],
  ["Ruim", "Ruim"],
  ["Precário", "Precário"],
];

export const SORT_OPTIONS = [
  ["", "Padrão"],
  ["age_desc", "Idade (Mais novos)"],
  ["age_asc", "Idade (Mais velhos)"],
];

export const BOOLEAN_OPTIONS = [
  ["", "Todos"],
  ["true", "Sim"],
  ["false", "Não"],
];

export function getOptionLabel(options, value, fallback) {
  const opt = options.find((option) => option[0] === value);
  return opt ? opt[1] : fallback;
}

export function getBooleanLabel(value) {
  if (value === true || value === "true") return "Sim";
  if (value === false || value === "false") return "Não";
  return "Todos";
}

export function getBooleanStringValue(value) {
  if (value === true) return "true";
  if (value === false) return "false";
  return "";
}

export function parseFilterValue(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "") return undefined;
  return value;
}

export function readBusSearchHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.BUS_SEARCH_HISTORY));
    return Array.isArray(raw) ? raw.map((term) => ({name: term})) : [];
  } catch {
    return [];
  }
}

export function saveBusSearchTerm(query) {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.BUS_SEARCH_HISTORY));
    const history = Array.isArray(raw) ? raw : [];
    const newHistory = [query, ...history.filter((t) => t !== query)].slice(0, HISTORY_LIMITS.BUS_SEARCH);
    localStorage.setItem(STORAGE_KEYS.BUS_SEARCH_HISTORY, JSON.stringify(newHistory));
    return newHistory.map((term) => ({name: term}));
  } catch {
    return [{name: query}];
  }
}
