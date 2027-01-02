import {DropdownButton, DropdownItem} from "react-bootstrap";

import Utils from "@/lib/classes/Utils.js";
import CacheManagerModal from "./cache-manager-modal.jsx";
import StorageManagerModal from "./storage-manager-modal.jsx";
import {useCacheControl} from "./use-cache-control.js";

export default function CacheControl() {
  const {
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
  } = useCacheControl();

  return (
    <>
      <DropdownButton
        id="dropdown-cache-button"
        title="Controlar armazenamento"
        variant="secondary"
        className="mt-1"
      >
        <DropdownItem onClick={handleShow}>
          Gerenciar arquivos de cache
        </DropdownItem>
        <DropdownItem onClick={handleShowStorage}>
          Gerenciar dados e configurações
        </DropdownItem>
        <DropdownItem onClick={() => {
          Utils.clearServiceWorker();
          window.location.reload();
        }}>
          Limpar cache geral
        </DropdownItem>
        <DropdownItem onClick={() => {
          if (localStorage) localStorage.clear();
          window.location.reload();
        }}>
          Limpar outros dados
        </DropdownItem>
      </DropdownButton>

      <CacheManagerModal
        show={show}
        handleClose={handleClose}
        cachesList={cachesList}
        cachesData={cachesData}
        handleDeleteCache={handleDeleteCache}
        handleDeleteCacheFile={handleDeleteCacheFile}
        handleClearAll={handleClearAll}
      />

      <StorageManagerModal
        show={showStorage}
        handleClose={handleCloseStorage}
        storageList={storageList}
        handleDeleteStorage={handleDeleteStorage}
        handleClearAllStorage={handleClearAllStorage}
      />
    </>
  );
}
