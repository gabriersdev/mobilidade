import {Outlet} from "react-router-dom";
import AppLayout from "@/components/layout/app-layout.jsx";
import CaptchaVerifier from "@/components/captcha-verifier/captcha-verifier.jsx";
import {useCaptcha} from "@/components/captcha-verifier/use-captcha.js";

function RequireCaptcha() {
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
