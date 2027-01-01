import {useEffect, useState} from "react";
import moment from "moment";
import apiClient from "@/lib/axios-config.js";
import {dateConfigs} from "@/resources/resources.js";

const citySummaryCache = new Map();

function getTodayCacheKey(slug) {
  const normalizedSlug = String(slug || "").trim().toLowerCase();
  const dateKey = moment().utcOffset(dateConfigs.UTC2).format("YYYY-MM-DD");
  return `${normalizedSlug}:${dateKey}`;
}

function clearCitySummaryCache() {
  citySummaryCache.clear();
}

function useCitySummary(slug = "sabara") {
  const normalizedSlug = String(slug || "").trim().toLowerCase();
  const cacheKey = getTodayCacheKey(normalizedSlug);
  const cachedSummary = normalizedSlug && citySummaryCache.has(cacheKey)
    ? citySummaryCache.get(cacheKey)
    : null;

  const [requestState, setRequestState] = useState({
    key: null,
    summary: null,
    error: null,
  });

  useEffect(() => {
    if (!normalizedSlug || cachedSummary) {
      return;
    }

    let isCancelled = false;

    async function fetchCitySummary() {
      try {
        const response = await apiClient.get(`/cities/${encodeURIComponent(normalizedSlug)}/summary`);
        const data = response.data || null;

        if (data) {
          citySummaryCache.set(cacheKey, data);
        }

        if (!isCancelled) {
          setRequestState({key: cacheKey, summary: data, error: null});
        }
      } catch (err) {
        if (!isCancelled) {
          setRequestState({key: cacheKey, summary: null, error: err});
        }
      }
    }

    fetchCitySummary();

    return () => {
      isCancelled = true;
    };
  }, [cacheKey, cachedSummary, normalizedSlug]);

  if (!normalizedSlug) {
    return {summary: null, loading: false, error: null};
  }

  if (cachedSummary) {
    return {summary: cachedSummary, loading: false, error: null};
  }

  const isCurrentRequest = requestState.key === cacheKey;

  return {
    summary: isCurrentRequest ? requestState.summary : null,
    loading: !isCurrentRequest,
    error: isCurrentRequest ? requestState.error : null,
  };
}

export {useCitySummary, clearCitySummaryCache};
export default useCitySummary;
