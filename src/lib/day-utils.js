import apiClient from "@/lib/axios-config.js";
import {getCurrentDayGroupName} from "./holiday-utils.js";
import {normalize} from "./string-utils.js";

let inFlightDayTypesRequest = null;

function transformDayTypeName(rawName) {
  if (!rawName) return "";
  const formatted = rawName
    .toLowerCase()
    .replaceAll("/", " e ")
    .replace(/PC(?<num>\d+)/gi, "- PC $1");
  return formatted.substring(0, 1).toUpperCase() + formatted.substring(1);
}

// Compartilha a requisição enquanto estiver em voo para evitar múltiplas chamadas paralelas em Promise.all
function fetchDayTypesTable() {
  if (!inFlightDayTypesRequest) {
    inFlightDayTypesRequest = apiClient
      .get("/day-tipes/")
      .then((response) =>
        (response.data || []).map((row) => [
          row["day_type_id"],
          transformDayTypeName(row["day_type_name"]),
        ])
      )
      .catch((error) => {
        console.log(error);
        return [];
      })
      .finally(() => {
        inFlightDayTypesRequest = null;
      });
  }
  return inFlightDayTypesRequest;
}

export async function convertNumberToDay(day) {
  const table = await fetchDayTypesTable();
  const find = table.find((item) => item[0] === parseInt(day, 10));

  if (!find) {
    console.error(`Dia ${day} não categorizado. Retornado: "Horário não mapeado".`);
    return "Horário não mapeado";
  }

  return find[1];
}

function scoreDayNameMatch(name, currentDayName, isVacation) {
  const normalizedName = normalize(name.toLowerCase());
  const nameHasVacation = normalizedName.includes("ferias") || normalizedName.includes("férias");
  const nameHasDay =
    normalizedName.includes(currentDayName) ||
    (currentDayName === "dia util" && (normalizedName.includes("dias uteis") || normalizedName.includes("dia util")));

  if (!nameHasDay) return -1;
  if (isVacation) return nameHasVacation ? 2 : 1;
  return nameHasVacation ? -1 : 2;
}

export async function getBestMatchDayIndex(uniqueDays, scope) {
  if (!uniqueDays || uniqueDays.length === 0) return -1;

  const convertedDayNames = await Promise.all(
    uniqueDays.map((day) => convertNumberToDay(day))
  );

  const dayGroup = getCurrentDayGroupName(scope);
  const currentDayNameRaw = Array.isArray(dayGroup) ? dayGroup[0] : dayGroup;
  const currentDayNameIsVacationRaw = Array.isArray(dayGroup) ? dayGroup[1] : null;

  const currentDayName = normalize(currentDayNameRaw.toLowerCase());
  const isVacation = Boolean(
    currentDayNameIsVacationRaw &&
    (currentDayNameIsVacationRaw.includes("ferias") || currentDayNameIsVacationRaw.includes("férias"))
  );

  let bestMatchIndex = -1;
  let bestMatchScore = -1;

  convertedDayNames.forEach((name, index) => {
    const score = scoreDayNameMatch(name, currentDayName, isVacation);
    if (score > bestMatchScore) {
      bestMatchScore = score;
      bestMatchIndex = index;
    }
  });

  return bestMatchIndex;
}
