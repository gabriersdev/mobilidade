import {useState, useEffect} from "react";
import apiClient from "@/lib/axios-config.js";

function extractHistoryArray(responseData) {
  if (Array.isArray(responseData?.[0])) {
    return responseData[0];
  }
  return Array.isArray(responseData) ? responseData : [];
}

export function useHistoryData(lineId, fetchHistoryFn) {
  const [error, setError] = useState(null);
  const [loaded, setIsLoaded] = useState(Boolean(lineId));
  const [data, setData] = useState([]);
  const [lineData, setLineData] = useState([]);

  useEffect(() => {
    if (!lineId) return;

    let isMounted = true;

    async function getData() {
      setIsLoaded(true);
      setError(null);
      setData([]);
      setLineData([]);

      try {
        const requests = [apiClient.post(`/lines/`, {id: lineId})];
        if (fetchHistoryFn) {
          requests.push(fetchHistoryFn());
        }

        const [lineResponse, historyResponse] = await Promise.all(requests);
        if (!isMounted) return;

        setLineData(Array.isArray(lineResponse?.data) ? lineResponse.data : []);
        setData(fetchHistoryFn ? extractHistoryArray(historyResponse?.data) : [1]);
      } catch (err) {
        if (!isMounted) return;
        console.error("Erro ao buscar dados:", err);
        setError(err);
      } finally {
        if (isMounted) {
          setIsLoaded(false);
        }
      }
    }

    getData();

    return () => {
      isMounted = false;
    };
  }, [lineId, fetchHistoryFn]);

  return {
    error: lineId ? error : null,
    loaded: Boolean(lineId) && loaded,
    data: lineId ? data : [],
    setData,
    lineData: lineId ? lineData : [],
  };
}
