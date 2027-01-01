import {useCallback, useState} from "react";

import {STORAGE_PREFIX} from "@/resources/constants.js";

function readAppStorageKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keys.push(key);
    }
  }
  return keys;
}

export function useCacheControl() {
  const [show, setShow] = useState(false);
  const [cachesList, setCachesList] = useState([]);
  const [cachesData, setCachesData] = useState({});

  const [showStorage, setShowStorage] = useState(false);
  const [storageList, setStorageList] = useState([]);

  const fetchCaches = useCallback(async () => {
    if (!("caches" in window)) return;

    try {
      const keys = await caches.keys();
      setCachesList(keys);

      const data = {};
      for (const key of keys) {
        const cache = await caches.open(key);
        const requests = await cache.keys();
        data[key] = requests.map((req) => req.url);
      }

      setCachesData(data);
    } catch (err) {
      console.error("Erro ao buscar caches", err);
    }
  }, []);

  const fetchStorage = useCallback(() => {
    setStorageList(readAppStorageKeys());
  }, []);

  const handleClose = useCallback(() => setShow(false), []);
  const handleShow = useCallback(() => {
    setShow(true);
    fetchCaches();
  }, [fetchCaches]);

  const handleCloseStorage = useCallback(() => setShowStorage(false), []);
  const handleShowStorage = useCallback(() => {
    fetchStorage();
    setShowStorage(true);
  }, [fetchStorage]);

  const handleDeleteCache = useCallback(async (cacheName) => {
    if (!("caches" in window)) return;
    try {
      await caches.delete(cacheName);
      await fetchCaches();
    } catch (err) {
      console.error("Erro ao deletar cache", err);
    }
  }, [fetchCaches]);

  const handleDeleteCacheFile = useCallback(async (cacheName, url) => {
    if (!("caches" in window)) return;
    try {
      const cache = await caches.open(cacheName);
      await cache.delete(url);
      await fetchCaches();
    } catch (err) {
      console.error("Erro ao deletar arquivo do cache", err);
    }
  }, [fetchCaches]);

  const handleClearAll = useCallback(async () => {
    if (!("caches" in window)) return;
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await fetchCaches();
    } catch (err) {
      console.error("Erro ao deletar todos os caches", err);
    }
  }, [fetchCaches]);

  const handleDeleteStorage = useCallback((key) => {
    localStorage.removeItem(key);
    fetchStorage();
  }, [fetchStorage]);

  const handleClearAllStorage = useCallback(() => {
    storageList.forEach((key) => localStorage.removeItem(key));
    fetchStorage();
  }, [storageList, fetchStorage]);

  return {
    show,
    cachesList,
    cachesData,
    handleClose,
    handleShow,
    showStorage,
    storageList,
    handleCloseStorage,
    handleShowStorage,
    handleDeleteCache,
    handleDeleteCacheFile,
    handleClearAll,
    handleDeleteStorage,
    handleClearAllStorage,
  };
}
