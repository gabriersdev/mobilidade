import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import moment from "moment";

import Utils from "@/lib/classes/Utils.js";
import socket, {connectSocket, disconnectSocket} from "@/lib/socket.js";
import {TIMING} from "@/resources/constants.js";

export const useBusPredictions = (selectedStop) => {
  const [data, setData] = useState([]);
  const [now, setNow] = useState(() => moment());
  const lastUpdateRef = useRef(moment());

  useEffect(() => {
    connectSocket();
    return () => disconnectSocket();
  }, []);

  useEffect(() => {
    if (!selectedStop) return;

    let isCurrent = true;
    const subscribedAt = Date.now();
    lastUpdateRef.current = moment();

    const handlePredictionsData = (response) => {
      if (!isCurrent) return;
      if (Date.now() - subscribedAt < TIMING.SOCKET_STALE_PACKET_MS) return;
      try {
        const axiosMainData = response?.[0]?.[0]?.[0]?.["get_arrival_predictions(?, ?)"];
        setData(Array.isArray(axiosMainData) ? JSON.parse(JSON.stringify(axiosMainData)).map(Utils.parseDatetimeTimezone) : []);
        lastUpdateRef.current = moment();
      } catch (error) {
        console.error("Error processing predictions data from socket:", error);
        setData([]);
      }
    };

    socket.on("predictions-data", handlePredictionsData);
    socket.emit("subscribe-predictions", {pointId: selectedStop.id});

    return () => {
      isCurrent = false;
      socket.off("predictions-data", handlePredictionsData);
      socket.emit("unsubscribe-predictions", {pointId: selectedStop.id});
    };
  }, [selectedStop]);

  useEffect(() => {
    const interval = setInterval(() => setNow(moment()), TIMING.CLOCK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedStop && now.diff(lastUpdateRef.current, "seconds") > TIMING.PREDICTION_RESUBSCRIBE_SECONDS) {
      socket.emit("subscribe-predictions", {pointId: selectedStop.id});
      lastUpdateRef.current = moment();
    }
  }, [now, selectedStop]);

  const busTimes = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data
      .filter((d) => moment(d?.["expected_arrival_time"]).isAfter(now))
      .sort((a, b) => moment(a?.["expected_arrival_time"]).diff(moment(b?.["expected_arrival_time"])))
      .slice(0, 3)
      .map((d, index) => {
        const diffMinutes = moment(d?.["expected_arrival_time"]).diff(now, "minutes");
        const timeLabel = diffMinutes <= 0 ? "agora" : `em ${diffMinutes} min`;
        const infoLabel = d?.["order_departure_point"] <= 1 ? "sai" : "aprox.";

        return {
          id: `${d.line_id}_${index}`,
          label: `${d.line_number} ${infoLabel} ${timeLabel}`.replace(/,/, ""),
          link: `/lines/${d.line_id}`,
        };
      });
  }, [data, now]);

  return busTimes;
};
