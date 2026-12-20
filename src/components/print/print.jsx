import {useCallback, useState} from "react";
import PropTypes from "prop-types";

import ToastComponent from "@/components/ui/toast/toast.jsx";
import GenericModal from "@/components/ui/modal/modal.jsx";
import PrintButton from "./PrintButton.jsx";

import {renderPdf, downloadPdf} from "./pdf-service.js";

function Print({variant, lineId}) {
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [modalContent, setModalContent] = useState({title: "", body: ""});

  const handlePrintError = useCallback((title, message) => {
    setModalContent({title, body: message});
    setShowErrorModal(true);
    setLoading(false);
  }, []);

  const handleClick = useCallback(async () => {
    if (!lineId) return;

    setLoading(true);

    try {
      const {blob, fileName} = await renderPdf(lineId, variant);
      downloadPdf(blob, fileName);
      setShowToast(true);
    } catch (err) {
      if (err?.status === 401) {
        return;
      }

      const errorMessage = err?.message || "";
      const userFriendlyMessage = errorMessage.toLowerCase().includes("muitas solicitações")
        ? `Espere um pouquinho! ${errorMessage}`
        : "Ocorreu um erro ao gerar o PDF. Por favor, tente novamente mais tarde.";
      handlePrintError("Opa!", userFriendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [lineId, variant, handlePrintError]);

  if (!lineId) {
    return null;
  }

  return (
    <div>
      <GenericModal
        show={showErrorModal}
        onHide={() => setShowErrorModal(false)}
        title={modalContent.title}
        body={modalContent.body}
      />
      <ToastComponent
        show={showToast}
        setShow={setShowToast}
        title="Mobilidade"
        time="agora"
        content={<span className="text-success">Arquivo para impressão gerado e baixado com sucesso!</span>}
      />
      <PrintButton loading={loading} onClick={handleClick}/>
    </div>
  );
}

Print.propTypes = {
  variant: PropTypes.oneOf(["departure-times", "departure-points"]).isRequired,
  lineId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
};

export default Print;
