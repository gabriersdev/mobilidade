import {arraysEqual, createArray, greaterThan} from "@/lib/array-utils.js";
import {diffToHuman, formatTime, parseDatetimeTimezone, safeParseDate, translateMonth, translateWeekDay} from "@/lib/date-utils.js";
import {clearServiceWorker, getSearchParamId, isSameDomain, updateActiveLink} from "@/lib/dom-utils.js";
import {getCurrentDayGroupName, getTodayHolidayData, getTodayVacationData} from "@/lib/holiday-utils.js";
import {convertNumberToDay, getBestMatchDayIndex} from "@/lib/day-utils.js";
import {checkIsValid, convertToSafeText, directionToText, formatMoney, getDirectionTitle, includeDotIfNotExists, normalize, resumeInfoLine, getContrastColor} from "@/lib/string-utils.js";
import {compareIntervals, formatFriendlyDuration} from "@/lib/interval-utils.js";
import generateVehicleDescription from "@/lib/bus-repo-utils.js";

import ReactUtils from "./ReactUtils.jsx";

export default class Utils {
  static updateActiveLink = updateActiveLink;
  static arraysEqual = arraysEqual;
  static createArray = createArray;
  static formatTime = formatTime;
  static resumeInfoLine = resumeInfoLine;
  static isSameDomain = isSameDomain;
  static convertToSafeText = convertToSafeText;
  static normalize = normalize;
  static convertNumberToDay = convertNumberToDay;
  static directionToText = directionToText;
  static getDirectionTitle = getDirectionTitle;
  static formatMoney = formatMoney;
  static renderText = ReactUtils.renderText;
  static processContents = ReactUtils.processContents;
  static wrapTextInArialIfNeeded = ReactUtils.wrapTextInArialIfNeeded;
  static translateMonth = translateMonth;
  static clearServiceWorker = clearServiceWorker;
  static diffToHuman = diffToHuman;
  static getTodayHolidayData = getTodayHolidayData;
  static getTodayVacationData = getTodayVacationData;
  static getCurrentDayGroupName = getCurrentDayGroupName;
  static greaterThan = greaterThan;
  static translateWeekDay = translateWeekDay;
  static parseDatetimeTimezone = parseDatetimeTimezone;
  static safeParseDate = safeParseDate;
  static getSearchParamId = getSearchParamId;
  static getBestMatchDayIndex = getBestMatchDayIndex;
  static checkIsValid = checkIsValid;
  static compareIntervals = compareIntervals;
  static formatFriendlyDuration = formatFriendlyDuration;
  static includeDotIfNotExists = includeDotIfNotExists;
  static generateVehicleDescription = generateVehicleDescription;
  static getContrastColor = getContrastColor;
}
