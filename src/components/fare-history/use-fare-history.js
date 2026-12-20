import {useCallback, useEffect, useState} from "react";
import apiClient from "@/lib/axios-config.js";

function checkValidNumericId(id) {
  return Boolean(id && /^\d+$/.test(String(id)));
}

export function useFareHistory(id) {
  const validId = checkValidNumericId(id);
  const [data, setData] = useState([]);
  const [lineData, setLineData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(validId);

  const isValidId = useCallback((value) => checkValidNumericId(value), []);

  useEffect(() => {
    if (!validId) return;

    let isMounted = true;

    async function fetchData() {
      setLoading(true);
      setError(null);
      setData([]);
      setLineData([]);

      try {
        const [lineResponse, fareHistoryResponse] = await Promise.all([
          apiClient.post(`/lines/`, {id}),
          apiClient.get(`/history/fares/${id}`),
        ]);

        if (!isMounted) return;

        setLineData(Array.isArray(lineResponse?.data) ? lineResponse.data : []);
        setData(Array.isArray(fareHistoryResponse?.data) ? fareHistoryResponse.data : []);
      } catch (err) {
        if (!isMounted) return;
        setError(err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, validId]);

  return {
    data: validId ? data : [],
    lineData: validId ? lineData : [],
    error: validId ? error : null,
    loading: validId && loading,
    isValidId,
  };
}
