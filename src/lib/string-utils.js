import {numberConfigs} from "@/resources/resources.js";

export function resumeInfoLine({modal, departure_location, destination_location}) {
  if (modal === 1) modal = 'ônibus'
  else if (modal === 2) modal = 'metrô'
  else modal = 'transporte público'
  
  return `Linha de ${!modal || !departure_location ? "transporte público de Sabará-MG" : (modal + " de " + departure_location + " para " + destination_location)}. As informações são verificadas periodicamente. Se algo estiver errado, envie um reporte.`;
}

export function formatLineAboutDescription(line) {
  const rawDescription = line?.description;
  const trimmedDescription = rawDescription != null ? String(rawDescription).trim() : "";
  const descriptionText = trimmedDescription && trimmedDescription !== "-"
    ? trimmedDescription
    : resumeInfoLine({});
  const lineNumberStr = line?.line_number != null ? String(line.line_number).trim() : "";
  const ritPrefix = Number(line?.company_id) === 4 && lineNumberStr
    ? `RIT ${lineNumberStr.at(0)}.`
    : "";

  if (!ritPrefix || descriptionText.toLowerCase().startsWith(ritPrefix.slice(0, -1).toLowerCase())) {
    return descriptionText;
  }

  return `${ritPrefix} ${descriptionText}`;
}

export function convertToSafeText(text) {
  if (!text) return '';
  
  let sanitize = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u0100-\u1EFF]/g, "");
  sanitize = sanitize.replace(/\s/g, "-");
  sanitize = sanitize.replace(/[,.]/g, '');
  sanitize = sanitize.replace(/^\w]/g, "");
  return sanitize.replace(/-{2,}/g, '-');
}

export function normalize(text) {
  if (text.normalize) return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u0100-\u1EFF]/g, "");
  return text;
}

export function directionToText(number) {
  switch (number) {
    case 0:
      return "Único";
    case 1:
      return "Ida";
    case 2:
      return "Volta";
    default:
      return " - ";
  }
}

export function getDirectionTitle(direction, departure, destination) {
  switch (direction) {
    case 1:
      return `Sentido ida - ${departure} -> ${destination}`;
    case 0:
      return `Sentido único - ${departure} ⇄ ${destination} - Ida e volta`;
    case 2:
      return `Sentido volta - ${destination} -> ${departure}`;
    default:
      return '';
  }
}

export function formatMoney(value) {
  return Intl.NumberFormat(numberConfigs.lang, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(value)
}

export function checkIsValid(id) {
  if (!id) return false
  if (!id.length) return false
  return id.match(/\d/g)
}

export function includeDotIfNotExists(str) {
  return [...str.trim().split()].pop() === "." ? str.trim() : `${str.trim()}.`
}

export function getContrastColor(hexColor) {
  if (!hexColor) return '#000000';
  const hex = hexColor.replace('#', '');
  if (hex.length !== 6 && hex.length !== 3) return '#000000';
  
  let r = parseInt(hex.length === 3 ? hex.slice(0, 1).repeat(2) : hex.slice(0, 2), 16);
  let g = parseInt(hex.length === 3 ? hex.slice(1, 2).repeat(2) : hex.slice(2, 4), 16);
  let b = parseInt(hex.length === 3 ? hex.slice(2, 3).repeat(2) : hex.slice(4, 6), 16);
  
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return (yiq >= 128) ? '#000000' : '#ffffff';
}
