import { useState, useCallback, useEffect } from "react";
import apiClient from "@/lib/axios-config.js";
import socket, { connectSocket, disconnectSocket } from '@/lib/socket.js';
import Utils from "@/lib/classes/Utils.js";
import {excludeSuspendedLines, isLineSuspended} from "@/lib/line-status-utils.js";
import moment from "moment";

export const useLiveData = (departurePointSelected) => {
  const [data, setData] = useState([]);
  const [dataNextDepartureTimes, setDataNextDepartureTimes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lines, setLines] = useState(null);
  const [suspendedLineIds, setSuspendedLineIds] = useState(() => new Set());
  const [departurePoints, setDeparturePoints] = useState(null);
  const [isOriginalFetch, setIsOriginalFetch] = useState(false);
  const [datetimeOriginalFetch, setDatetimeOriginalFetch] = useState(null);

  useEffect(() => {
    connectSocket();
    return () => disconnectSocket();
  }, []);

  const fetchInitialData = useCallback(async (setDeparturePointSelected) => {
    await apiClient.get(`/lines/`).then((c) => {
      const rawLines = Array.isArray(c.data) ? c.data : [];
      setSuspendedLineIds(new Set(rawLines.filter(isLineSuspended).map((line) => String(line.line_id))));
      setLines(excludeSuspendedLines(rawLines).map(line => {
        return {
          id: line?.["line_id"] ?? -1,
          title: Utils.renderText((line?.["line_number"] + " - ") + (line?.["line_name"] ?? "")),
          name: Utils.renderText(line?.["departure_location"] + " ⇄ " + line?.["destination_location"])
        }
      }));
    }).catch((error) => {
      setError(error);
    });
    
    await apiClient.get(`/physical-departure-points/`).then((c) => {
      setDeparturePoints(c.data?.[0].map((c, index) => {
        const formattedObject = {
          id: c?.["stop_id"] ?? -1,
          title: (((c?.["stop_name"] ? c?.["stop_name"] + " - " : "") + " " + c?.["address"] + (index <= 14 ? ` ★` : ''))?.trim() ?? "").replaceAll("/", " - "),
          name: (c?.["address"]?.trim() ?? "").replaceAll("/", " - "),
        }
        
        if (formattedObject.id && parseInt(formattedObject.id, 10) === 4095) setDeparturePointSelected(formattedObject);
        return formattedObject;
      }));
    }).catch((error) => {
      setError(error);
    });
   
  }, []);

  const handlePredictionsData = useCallback((response) => {
    try {
      const axiosMainData = response?.[0]?.[0]?.[0]?.["get_arrival_predictions(?, ?)"];
      const axiosNextDepartureTimes = response?.[1]?.[0]?.[0]?.["@out"];
      
      if (Array.isArray(axiosMainData)) {
        setData(JSON.parse(JSON.stringify(axiosMainData)).map(Utils.parseDatetimeTimezone));
      } else {
        setData([]);
      }
      
      if (axiosNextDepartureTimes && Array.isArray(JSON.parse(axiosNextDepartureTimes))) {
        setDataNextDepartureTimes(JSON.parse(axiosNextDepartureTimes).map(Utils.parseDatetimeTimezone));
      } else {
        setDataNextDepartureTimes([]);
      }
      
      setIsOriginalFetch(true);
      setDatetimeOriginalFetch(moment());
      setError(null);
    } catch (err) {
      console.error("Error processing live data from socket:", err);
      setError("Erro ao processar dados.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchData = async (pointSelected, isRefresh = false) => {
    if (!pointSelected) return;
    if (!isRefresh) setLoading(true);
    socket.emit('subscribe-predictions', { pointId: pointSelected?.["id"] ?? -1 });
  };

  const fetchPhysicalPointId = async (pointId) => {
    const s = await apiClient.post(`/departure-points/physical-point`, {pointId})
      .catch((error) => {
        console.log(error);
        setError("Ocorreu um erro ao consultar o banco de dados");
      });
    return s?.data?.[0]?.[0]?.["physical_stop_id"];
  }

  // Effect to reset and fetch data on point change
  useEffect(() => {
    if (departurePointSelected) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData([]);
      setDataNextDepartureTimes([]);
      setLoading(true);
      let isCurrent = true;
      const subscribedAt = Date.now();
      const scopedHandlePredictionsData = (response) => {
        if (!isCurrent) return;
        if (Date.now() - subscribedAt < 800) return; // Ignore old in-flight packets
        handlePredictionsData(response);
      };
      
      socket.on('predictions-data', scopedHandlePredictionsData);
      socket.emit('subscribe-predictions', { pointId: departurePointSelected.id });

      return () => {
        isCurrent = false;
        socket.off('predictions-data', scopedHandlePredictionsData);
        socket.emit('unsubscribe-predictions', { pointId: departurePointSelected.id });
      };
    } else {
      setData(null);
      setDataNextDepartureTimes(null);
    }
  }, [departurePointSelected, handlePredictionsData]);



  useEffect(() => {
    if (!departurePointSelected || !datetimeOriginalFetch) return;
    
    const intervalId = setInterval(() => {
      const diffSeconds = moment().diff(datetimeOriginalFetch, 'seconds');
      if (diffSeconds > 60) {
        socket.emit('subscribe-predictions', { pointId: departurePointSelected.id });
        setDatetimeOriginalFetch(moment());
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [departurePointSelected, datetimeOriginalFetch]);


  return {
    data, setData,
    dataNextDepartureTimes, setDataNextDepartureTimes,
    error, setError,
    loading, setLoading,
    lines, setLines,
    suspendedLineIds,
    departurePoints, setDeparturePoints,
    isOriginalFetch, setIsOriginalFetch,
    datetimeOriginalFetch, setDatetimeOriginalFetch,
    fetchInitialData, fetchData, fetchPhysicalPointId
  };
};
