import {useEffect, useState} from "react";
import apiClient from "@/lib/axios-config.js";

function useCompany(id) {
  const [data, setData] = useState(null);
  const [lines, setLines] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    let isCancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      setData(null);
      setLines([]);
      setVehicles([]);

      try {
        const response = await apiClient.get(`/companies/${id}`);
        const companyPayload = response.data || null;

        if (!isCancelled) {
          setData(companyPayload);
          setLines(Array.isArray(companyPayload?.lines) ? companyPayload.lines : []);
          setVehicles(Array.isArray(companyPayload?.vehicles) ? companyPayload.vehicles : []);
        }
      } catch (err) {
        if (!isCancelled) {
          if (err?.response?.status === 404) {
            setData(null);
            setLines([]);
            setVehicles([]);
            setError(null);
          } else {
            setError(err);
          }
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  return {
    data: id ? data : null,
    lines: id ? lines : [],
    vehicles: id ? vehicles : [],
    loading: id ? loading : false,
    error: id ? error : null,
  };
}

export {useCompany};
export default useCompany;
