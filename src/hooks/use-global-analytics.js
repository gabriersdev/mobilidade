import {useEffect, useState} from "react";
import axios from "axios";
import {useLocation} from "react-router-dom";

import {useCaptcha} from "@/components/captcha-verifier/use-captcha.js";
import config from "@/resources/config.js";
import {EXTERNAL_URLS} from "@/resources/constants.js";

export const useGlobalAnalytics = () => {
  const [publicIp, setPublicIp] = useState(null);
  const location = useLocation();
  const {isVerified} = useCaptcha();

  useEffect(() => {
    if (window.location.hostname !== "localhost") {
      fetch(EXTERNAL_URLS.IPIFY_API)
        .then((response) => response.json())
        .then((data) => setPublicIp(data?.ip ?? -1))
        .catch((error) => {
          setPublicIp(1);
          console.log("Erro ao obter IP:", error);
        });
    }
  }, []);

  useEffect(() => {
    if (isVerified && publicIp && window.location.hostname !== "localhost") {
      axios.post(`${config.host}/api/logs/`, {
        event_type: "Access page",
        event_details: `Access URL: ${window.location.href}`,
        os: navigator.userAgent,
        browser: navigator.userAgent,
        ip_address: publicIp,
        user_agent: navigator.userAgent,
        page: window.location.pathname,
        line_id_access: window.location.pathname.includes("lines/") ? window.location.pathname.split("/").pop() : null,
        referrer: document.referrer || "",
      }).catch((error) => {
        console.log("Ocorreu um erro ao registrar log.", error);
      });
    }
  }, [isVerified, location, publicIp]);
};
