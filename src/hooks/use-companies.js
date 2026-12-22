import {useEffect, useState} from "react";
import apiClient from "@/lib/axios-config.js";

const companiesCache = new Map();

function filterCompaniesWithLines(list) {
  return list.filter((company) => Number(company?.count_lines_actives || 0) > 0);
}

function clearCompaniesCache() {
  companiesCache.clear();
}

function useCompanies({onlyWithLines = false} = {}) {
  const cacheKey = onlyWithLines ? "with-lines" : "all";
  const [companies, setCompanies] = useState(() => {
    if (companiesCache.has(cacheKey)) {
      return companiesCache.get(cacheKey);
    }
    if (onlyWithLines && companiesCache.has("all")) {
      return filterCompaniesWithLines(companiesCache.get("all"));
    }
    return [];
  });
  const [loading, setLoading] = useState(() => {
    if (companiesCache.has(cacheKey)) return false;
    if (onlyWithLines && companiesCache.has("all")) return false;
    return true;
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (companiesCache.has(cacheKey)) {
      return;
    }

    if (onlyWithLines && companiesCache.has("all")) {
      const filtered = filterCompaniesWithLines(companiesCache.get("all"));
      companiesCache.set(cacheKey, filtered);
      return;
    }

    let isCancelled = false;

    async function fetchCompanies() {
      setLoading(true);
      setError(null);

      try {
        const response = await apiClient.get("/companies", {
          params: onlyWithLines ? {onlyWithLines: true} : undefined,
        });
        const rawList = Array.isArray(response.data) ? response.data : [];
        const normalizedList = onlyWithLines ? filterCompaniesWithLines(rawList) : rawList;

        companiesCache.set(cacheKey, normalizedList);
        if (!onlyWithLines) {
          companiesCache.set("with-lines", filterCompaniesWithLines(rawList));
        }

        if (!isCancelled) {
          setCompanies(normalizedList);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    fetchCompanies();

    return () => {
      isCancelled = true;
    };
  }, [cacheKey, onlyWithLines]);

  return {companies, loading, error};
}

export {useCompanies, clearCompaniesCache};
export default useCompanies;
