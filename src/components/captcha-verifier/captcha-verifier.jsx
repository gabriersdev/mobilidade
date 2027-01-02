import {useEffect, useRef, useState} from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import {Button} from "react-bootstrap";

import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import {EXTERNAL_URLS} from "@/resources/constants.js";
import CaptchaFooter from "./captcha-footer.jsx";
import {useCaptcha} from "./use-captcha.js";

const INITIAL_STATUS = "Complete o desafio para continuar.";

const CONTAINER_STYLE = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  height: "90vh",
  textAlign: "center",
};

function CaptchaVerifier() {
  const [token, setToken] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState(INITIAL_STATUS);
  const {verifyToken, resetVerification} = useCaptcha();
  const captchaRef = useRef(null);

  function onVerify(verifiedToken) {
    setToken(verifiedToken);
    setVerificationStatus("Verificando...");
  }

  function onReset() {
    if (captchaRef.current) captchaRef.current.resetCaptcha();
    setToken(null);
    setVerificationStatus(INITIAL_STATUS);
    resetVerification();
  }

  useEffect(() => {
    if (!token) return;

    async function verify() {
      const result = await verifyToken(token);
      if (result.success) {
        setVerificationStatus(result.message);
        return;
      }
      setVerificationStatus(`Falha na verificação: ${result.message}. Por favor tente novamente.`);
    }

    verify();
  }, [token, verifyToken]);

  return (
    <section>
      <div style={CONTAINER_STYLE}>
        <p>{verificationStatus}</p>
        <div className="d-flex align-items-center flex-wrap gap-1 justify-content-center flex-column">
          <HCaptcha
            ref={captchaRef}
            sitekey={import.meta.env?.["VITE_HC_SITE_KEY"]}
            size="normal"
            onVerify={onVerify}
          />
          <Button variant="secondary" className="px-3" onClick={onReset}>Resetar</Button>
        </div>
        <span className="text-small mx-auto text-balance d-block mt-2 text-body-secondary" style={{maxWidth: 600}}>
          Ao continuar você concorda com a{" "}
          <ExternalLink to={EXTERNAL_URLS.HCAPTCHA_PRIVACY} newTab={false} hrefLang="pt-BR" className="fs-inherit link-info">
            política de privacidade
          </ExternalLink>{" "}
          e os{" "}
          <ExternalLink to={EXTERNAL_URLS.HCAPTCHA_TERMS} newTab={false} hrefLang="pt-BR" className="fs-inherit link-info">
            termos de serviço
          </ExternalLink>{" "}
          do HCaptcha. A responsabilidade pelo processamento deste captcha é nossa e do HCaptcha.
        </span>
      </div>

      <CaptchaFooter/>
    </section>
  );
}

export default CaptchaVerifier;
