import moment from "moment";

import Utils from "@/lib/classes/Utils.js";

export function isNumericLineId(value) {
  return Boolean(value && /^\d+$/.test(String(value)));
}

export function parseHistoryDateParam(dateParam) {
  if (!dateParam || !/^(\d{4})X(\d{2})X(\d{2})$/.test(dateParam)) {
    return null;
  }

  const isoDate = dateParam.replaceAll("X", "-");
  const parsed = moment(`${isoDate}T00:00:00-03:00`);
  if (!parsed.isValid() || parsed.format("YYYY-MM-DD") !== isoDate) {
    return null;
  }

  return {
    isoDate,
    formattedDot: dateParam.split("X").toReversed().join("."),
    momentInstance: parsed,
  };
}

export function formatLineHistoryTitle(line) {
  return `Linha ${line?.line_number} - ${line?.departure_location} ⇄ ${line?.destination_location}`.replaceAll("/", " ⇄ ");
}

export function formatLineBreadcrumbLabel(line) {
  return `${line?.line_number || "Linha"} - ${line?.line_name || ""}`.replaceAll("/", " ⇄ ");
}

export function formatHistoryDayPtBr(momentInstance) {
  const day = Utils.renderText(momentInstance.format("DD"));
  const month = Utils.translateMonth(momentInstance.format("MMMM")?.toLowerCase());
  const year = momentInstance.format("YYYY");
  return `${day} de ${month} de ${year}`;
}
