import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import moment from "moment";

import FastForwardIcon from "@/components/ui/fast-forward-icon/fast-forward-icon.jsx";
import {TIMING} from "@/resources/constants.js";

function getIndicatorState(departureTime, currentHHmm) {
  const now = moment(`2020-01-01T${currentHHmm}:00`);
  const departure = moment(`2020-01-01T${departureTime}:00`);
  const diffSeconds = now.diff(departure, "seconds");

  if (diffSeconds < -TIMING.DEPARTURE_PROXIMITY_SECONDS) return "upcoming";
  if (diffSeconds <= 0) return "next";
  return "passed";
}

function DepartureTimeIndicator({departureTime, tableIndex, defaultEventKey, type, currentTime}) {
  const isActiveToday = type !== "history" && tableIndex.toString() === defaultEventKey?.[0];
  const [fallbackTime, setFallbackTime] = useState(() => moment().format("HH:mm"));

  useEffect(() => {
    if (!isActiveToday || currentTime !== undefined) return;

    const intervalId = setInterval(() => {
      const next = moment().format("HH:mm");
      setFallbackTime((prev) => (prev === next ? prev : next));
    }, TIMING.CLOCK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [isActiveToday, currentTime]);

  if (!isActiveToday) return null;

  const state = getIndicatorState(departureTime, currentTime ?? fallbackTime);

  if (state === "upcoming") {
    return (
      <div className="text-secondary d-inline-block">
        <FastForwardIcon className="bi bi-fast-forward-circle-fill pb-1"/>
      </div>
    );
  }

  if (state === "next") {
    return (
      <div className="text-danger d-inline-flex align-items-center">
        <span className="px-1 text-small">Prox.</span>
        <FastForwardIcon/>
      </div>
    );
  }

  return null;
}

DepartureTimeIndicator.propTypes = {
  departureTime: PropTypes.string.isRequired,
  tableIndex: PropTypes.number.isRequired,
  defaultEventKey: PropTypes.array,
  type: PropTypes.oneOf(["history", "current"]),
  currentTime: PropTypes.string,
};

export default DepartureTimeIndicator;
