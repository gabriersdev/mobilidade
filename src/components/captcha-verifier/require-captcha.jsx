import {Outlet} from "react-router-dom";
import {useEffect} from "react";

import AppLayout from "@/components/layout/app-layout.jsx";
import CaptchaVerifier from "@/components/captcha-verifier/captcha-verifier.jsx";
import {useCaptcha} from "@/components/captcha-verifier/use-captcha.js";
import {defaultDescriptionPage} from "@/resources/resources";

function RequireCaptcha() {
  useEffect(() => {
    // TODO - definir de forma dinâmica TODOS os document.title
    document.title = defaultDescriptionPage;
  }, []);
  
  const {isVerified} = useCaptcha();
  
  if (!isVerified) {
    return <CaptchaVerifier/>;
  }
  
  return (
    <AppLayout>
      <Outlet/>
    </AppLayout>
  );
}

export default RequireCaptcha;
