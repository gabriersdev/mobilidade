import {useEffect, useState} from 'react';
import apiClient from "@/lib/axios-config.js";
import {useCaptcha} from "@/components/captcha-verifier/use-captcha.js";
import {excludeSuspendedLines} from "@/lib/line-status-utils.js";

const cache = new Map();

function clearLinesCache() {
  cache.clear();
}

function useLines(variant = 'all', params = {}) {
  const {isVerified} = useCaptcha();
  const shouldFetch = isVerified && variant !== null;
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(shouldFetch);
  const serializedParams = JSON.stringify(params);

  useEffect(() => {
    if (!shouldFetch) {
      return;
    }

    let isCancelled = false;

    async function fetchLines() {
      const cacheKey = variant + serializedParams;
      if (cache.has(cacheKey)) {
        if (!isCancelled) {
          setData(cache.get(cacheKey));
          setError(null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      let apiURL = `/lines/`;
      let method = 'get';
      let payload = undefined;

      if (variant === 'main') {
        apiURL = `/lines/main`;
      } else if (variant === 'similar-lines') {
        apiURL = `/lines/similar-lines`;
        method = 'post';
        payload = JSON.parse(serializedParams);
      }

      try {
        const response = method === 'post'
          ? await apiClient.post(apiURL, payload)
          : await apiClient.get(apiURL);
        const fetchedData = excludeSuspendedLines(response.data);
        cache.set(cacheKey, fetchedData);
        if (!isCancelled) {
          setData(fetchedData);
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

    fetchLines().then();

    return () => {
      isCancelled = true;
    };
  }, [shouldFetch, variant, serializedParams]);

  return {
    data: shouldFetch ? data : [],
    error: shouldFetch ? error : null,
    loading: shouldFetch ? loading : false,
    requiresVerification: !isVerified,
  };
}

export {useLines, clearLinesCache};
export default useLines;
