import {useEffect, useState} from "react";

import {mapChangesByDirection} from "@/components/ui/change-indicator/change-indicator-utils.js";
import apiClient from "@/lib/axios-config.js";

export function useDeparturePoints(lineId) {
  const [data, setData] = useState([]);
  const [changesByDirection, setChangesByDirection] = useState({});
  const [error, setError] = useState(null);
  const [isLoaded, setIsLoaded] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let isCancelled = false;

    async function searchDeparturePoints() {
      setIsLoaded(true);
      setError(null);
      setData([]);
      setChangesByDirection({});

      try {
        const [pointsResponse, changesResponse] = await Promise.all([
          apiClient.post("/departure_points/", {line_id: lineId}, {signal: controller.signal}),
          apiClient
            .get(`/departure-points/${lineId}/changes`, {signal: controller.signal})
            .catch(() => ({data: {directions: []}})),
        ]);

        if (isCancelled) return;
        setData(pointsResponse.data);
        setChangesByDirection(mapChangesByDirection(changesResponse?.data));
      } catch (err) {
        if (isCancelled || err.code === "ERR_CANCELED") return;
        console.error("Erro ao buscar dados:", err);
        setError(err);
      } finally {
        if (!isCancelled) {
          setIsLoaded(false);
        }
      }
    }

    searchDeparturePoints();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [lineId]);

  return {data, changesByDirection, error, isLoaded};
}
