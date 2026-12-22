import {useEffect, useRef, useState} from 'react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import {useCaptcha} from '@/components/captcha-verifier/use-captcha.js';
import {Link} from "react-router-dom";
import {Badge, Button} from "react-bootstrap";
import {offlineSearchFonts} from "@/resources/offline-infos.js";
import moment from "moment";
import liveMaps from "@/resources/live-map.js";
import {openRoutes} from "@/resources/open-routes.jsx";
import {getOpenRouteLinks} from "@/lib/open-routes-utils.js";
import {traditionalRedirectProps} from "@/resources/resources.js";

const publicLinks = getOpenRouteLinks(openRoutes);

function CaptchaVerifier() {
  const [token, setToken] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState('Complete o desafio para continuar.');
  const {verifyToken, resetVerification} = useCaptcha();
  const captchaRef = useRef(null);
  
  const onVerify = (token) => {
    setToken(token);
    setVerificationStatus('Verificando...');
  };
  
  const onReset = () => {
    if (captchaRef.current) captchaRef.current.resetCaptcha();
    setToken(null);
    setVerificationStatus('Complete o desafio para continuar.');
    resetVerification();
  };
  
  useEffect(() => {
    if (token) {
      const verify = async () => {
        const result = await verifyToken(token);
        if (result.success) setVerificationStatus(result.message);
        else setVerificationStatus(`Falha na verificação: ${result.message}. Por favor tente novamente.`);
      };
      
      verify();
    }
  }, [token, verifyToken]);
  
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '90vh',
    textAlign: 'center'
  };
  
  return (
    <section>
      <div style={containerStyle}>
        <p>{verificationStatus}</p>
        <div className={"d-flex align-items-center flex-wrap gap-1 justify-content-center flex-column"}>
          <HCaptcha
            ref={captchaRef}
            sitekey={import.meta.env?.["VITE_HC_SITE_KEY"]}
            size="normal"
            onVerify={onVerify}
          />
          <Button variant={"secondary"} className={"px-3"} onClick={onReset}>Resetar</Button>
        </div>
        <span className={"text-small mx-auto text-balance d-block mt-2 text-body-secondary"} style={{maxWidth: 600}}>
          Ao continuar você concorda com a <Link to={"https://www.hcaptcha.com/privacy?hl=pt-BR"} hrefLang={"pt-BR"} className={"fs-inherit link-info"}>política de privacidade</Link> e os <Link to={"https://www.hcaptcha.com/terms?hl=pt-BR"} hrefLang={"pt-BR"} className={"fs-inherit link-info"}>termos de serviço</Link> do HCaptcha. A responsabilidade pelo processamento deste captcha é nossa e do HCaptcha.
        </span>
      </div>
      
      {/*TODO - quebrar em outro componente e importá-lo de outro local*/}
      <div className={"mx-3"}>
        <footer className={"container py-3 bg-body-tertiary mb-3 rounded d-flex gap-3 flex-column mx-auto"}>
          {/*TODO - componentizar e reutilizar offlineInfoSection*/}
          {
            offlineSearchFonts.some(o => Boolean(o.label) && Boolean(o.requestURL)) ? (
              <section className={"d-flex gap-2 flex-column align-items-start"}>
                <div>
                  <span className={"d-block text-body-tertiary"}>Consultas offline</span>
                </div>
                
                <div className={"d-flex gap-2 flex-wrap"}>
                  {
                    offlineSearchFonts.map((font, key) => (
                      <Button
                        as={Link}
                        to={font.requestURL}
                        variant={"primary"}
                        size={"sm"}
                        className={"d-flex flex-wrap align-items-center gap-1"}
                        key={key}
                        // TODO - tratar warning de eslint
                        {...traditionalRedirectProps}
                      >
                      <span className={"text-base line-clamp-1"}>
                        {font.label}
                      </span>
                        {
                          (font.requestURL.startsWith("http") || font.requestURL.startsWith("https")) && (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 26" height="16" className="d-none d-md-block" width="16" fill="currentColor">
                              <path d="M5,21q-0.83,0-1.41-0.59T3,19V5Q3,4.17 3.59,3.59T5,3h7V5H5V19H19V12h2v7q0,0.82-0.59,1.41T19,21H5Zm4.7-5.3L8.3,14.3L17.6,5H14V3h7v7H19V6.4L9.7,15.7Z"/>
                            </svg>
                          )
                        }
                      </Button>
                    ))
                  }
                </div>
              </section>
            ) : (
              <span><i className="bi bi-c-circle"></i> {moment().get("y")} Mobilidade</span>
            )
          }
          
          {
            Object.values(liveMaps).some(([, url]) => Boolean(url)) && (
              <section className={"d-flex gap-2 flex-column align-items-start"}>
                <div>
                  <span className={"d-block text-body-tertiary"}>Mapas offline</span>
                </div>
                
                <div className={"d-flex gap-2 flex-wrap"}>
                  {
                    // TODO - reaproveitar o componente usado em company/company-detail.jsx
                    Object.entries(liveMaps)
                      .filter(([, [, url]]) => Boolean(url))
                      // TODO - tratar warning de eslint
                      .toSorted((a, b) => Number(a[0]) > Number(b[0]))
                      .map(([key, [lineNumber, url]]) => (
                        <Badge
                          key={key}
                          pill
                          as={Link}
                          to={url}
                          className="rounded-5 text-decoration-none"
                          style={{letterSpacing: '0.5px'}}
                          // TODO - tratar warning de eslint
                          {...traditionalRedirectProps}
                        >
                          N.º {lineNumber}
                        </Badge>
                      ))
                  }
                </div>
              </section>
            )
          }
          
          {
            publicLinks.length > 0 && (
              <section className={"d-flex gap-2 flex-column align-items-start"}>
                <div>
                  <span className={"d-block text-body-tertiary"}>Acesso livre</span>
                </div>
                
                <div className={"d-flex gap-2 flex-wrap"}>
                  {publicLinks
                    .toSorted((a, b) => a.label.localeCompare(b.label))
                    .map((route) => (
                      <Button
                        key={route.path}
                        as={Link}
                        to={route.path}
                        variant={"info"}
                        size={"sm"}
                      >
                      <span className={"text-base"}>
                        {route.label}
                      </span>
                      </Button>
                    ))}
                </div>
              </section>
            )
          }
        </footer>
      </div>
    </section>
  );
}

export default CaptchaVerifier;
