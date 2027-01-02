import moment from "moment";

import {getAllHolidays, getVacation} from "@/resources/holidays.js";
import {getAllExceptions} from "@/resources/holidays/exceptions.js";

const HOLIDAY_SCOPE_PRIORITY = {
  line: 1,
  municipal: 2,
  metropolitan: 3,
  state: 4,
  national: 5,
};

const WEEKDAY_GROUP_MAP = {
  0: "domingo",
  6: "sábado",
};

function normalizeText(text) {
  if (!text) return "";
  return String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function getLocalTodayStart() {
  const m = moment();
  const month = String(m.get("month") + 1).padStart(2, "0");
  const day = String(m.get("date")).padStart(2, "0");
  return moment(`${m.get("year")}-${month}-${day}T00:00:00-03:00`);
}

function extractTargetInfo(target) {
  if (typeof target === "object") {
    return {
      lineId: target.line_id || target.id || target.line_number || null,
      lineScopeNum: target.scope !== undefined ? Number(target.scope) : null,
      departureLoc: normalizeText(target.departure_location),
      destinationLoc: normalizeText(target.destination_location),
    };
  }

  if (typeof target === "number") {
    return {lineId: null, lineScopeNum: target, departureLoc: "", destinationLoc: ""};
  }

  if (typeof target === "string") {
    const lower = target.toLowerCase();
    let lineScopeNum = null;
    if (lower === "metropolitano" || lower === "2") lineScopeNum = 2;
    else if (lower === "municipal" || lower === "1") lineScopeNum = 1;
    return {lineId: null, lineScopeNum, departureLoc: "", destinationLoc: ""};
  }

  return {lineId: null, lineScopeNum: null, departureLoc: "", destinationLoc: ""};
}

function matchesMunicipalScope(event, {lineScopeNum, departureLoc, destinationLoc}) {
  const eventCity = normalizeText(event.city);

  if (departureLoc || destinationLoc) {
    if (departureLoc.includes(eventCity) || destinationLoc.includes(eventCity)) {
      return true;
    }
  }

  return lineScopeNum === 1 && eventCity.includes("sabara");
}

function matchesMetropolitanScope(event, {lineScopeNum, departureLoc, destinationLoc}) {
  if (lineScopeNum !== 2) return false;
  if (!event.city) return true;

  const eventCity = normalizeText(event.city);
  if (!departureLoc && !destinationLoc) return true;

  return departureLoc.includes(eventCity) || destinationLoc.includes(eventCity);
}

function withVacationIfApplicable(groupName, consideringVacations) {
  const shouldConsiderVacations = consideringVacations === null || consideringVacations === undefined || consideringVacations === true;
  if (shouldConsiderVacations && getTodayVacationData()) {
    return [groupName, "ferias"];
  }
  return [groupName];
}

export function isEventApplicableToLine(event, target) {
  if (!event.scope || event.scope === "national" || event.scope === "all") {
    return true;
  }

  if (!target) {
    return false;
  }

  const targetInfo = extractTargetInfo(target);

  if (Array.isArray(event.lineIds) && event.lineIds.length > 0 && targetInfo.lineId) {
    if (event.lineIds.some((id) => String(id) === String(targetInfo.lineId))) {
      return true;
    }
  }

  if (event.scope === "state") {
    return !event.state || event.state.toUpperCase() === "MG";
  }

  if (event.scope === "municipal") {
    return matchesMunicipalScope(event, targetInfo);
  }

  if (event.scope === "metropolitan") {
    return matchesMetropolitanScope(event, targetInfo);
  }

  return false;
}

export function getTodayHolidayData(target) {
  const now = getLocalTodayStart();
  const todayHolidays = getAllHolidays(now.year()).filter((h) => now.diff(h.date, "days") === 0);

  if (todayHolidays.length === 0) return undefined;

  const applicableHolidays = todayHolidays
    .filter((h) => isEventApplicableToLine(h, target))
    .toSorted((a, b) => (HOLIDAY_SCOPE_PRIORITY[a.scope] || 99) - (HOLIDAY_SCOPE_PRIORITY[b.scope] || 99));

  return applicableHolidays[0];
}

export function getTodayVacationData() {
  return getVacation(getLocalTodayStart());
}

export function getTodayExceptionData(target) {
  const now = getLocalTodayStart();
  const todayExceptions = getAllExceptions(now.year(), {includeNational: true})
    .filter((e) => now.diff(e.date, "days") === 0);

  if (todayExceptions.length === 0) return undefined;

  return todayExceptions.find((e) => isEventApplicableToLine(e, target));
}

export function getCurrentDayGroupName(target, consideringVacations) {
  const exception = getTodayExceptionData(target);
  if (exception) {
    return withVacationIfApplicable(exception.groupName, consideringVacations);
  }

  const holiday = getTodayHolidayData(target);
  if (holiday) {
    return withVacationIfApplicable(holiday.scheduleTarget || "domingo", consideringVacations);
  }

  const regularDayGroup = WEEKDAY_GROUP_MAP[moment().get("day")] || "dia útil";
  return withVacationIfApplicable(regularDayGroup, consideringVacations);
}

