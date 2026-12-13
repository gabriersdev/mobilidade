import {Route, Routes} from 'react-router-dom';
import {useCaptcha} from '@/components/captcha-verifier/use-captcha.js';
import {useGlobalEffects} from '@/hooks/use-global-effects.js';
import AppLayout from '@/components/layout/app-layout.jsx';
import {Company, DeparturePoints, Development, Guide, HistoryDayDepartureTimes, HistoryDepartureTimes, HistoryFares, Home, Lines, Live, Manifest, News, NotFound, Privacy, SabaraInfo, Search, TermsOfService} from "@/pages/index.d.ts";
import CaptchaVerifier from "@/components/captcha-verifier/captcha-verifier.jsx";
import Busao0800 from "@/pages/busao-0800/busao-0800.jsx";
import BusDetails from "@/pages/bus-repo/bus-details.jsx";
import BusList from "@/pages/bus-repo/bus-list.jsx";
import {func} from "prop-types";

const AppRouter = () => {
  // O hook agora também pode expor uma função para realizar a verificação no backend.
  const {isVerified, handleVerification} = useCaptcha();
  useGlobalEffects();
  
  // Se o usuário não estiver verificado, mostramos o Captcha.
  // A prop 'onSuccess' será chamada pelo CaptchaVerifier com o token do captcha,
  // que então aciona a verificação completa no backend.
  if (!isVerified) return <CaptchaVerifier onSuccess={handleVerification}/>;
  
  return (
    <AppLayout>
      <Routes>
        <Route path="*" element={<NotFound/>}/>
        <Route path="/404" element={<NotFound/>}/>
        <Route path="/" element={<Home/>}/>
        <Route path="/search" element={<Search/>}/>
        <Route path="/lines/:id?" element={<Lines/>}/>
        <Route path="/privacy" element={<Privacy/>}/>
        <Route path="/company/:id?" element={<Company/>}/>
        <Route path="/news/:id?" element={<News/>}/>
        <Route path="/guide" element={<Guide/>}/>
        <Route path="/live" element={<Live/>}/>
        <Route path="/history/departure-times/:id" element={<HistoryDepartureTimes/>}/>
        <Route path="/history/departure-times/:id/:id" element={<HistoryDayDepartureTimes/>}/>
        <Route path="/history/fares/:id" element={<HistoryFares/>}/>
        <Route path="/history/departure-points/:id" element={<DeparturePoints/>}/>
        <Route path="/sabara" element={<SabaraInfo/>}/>
        <Route path="/manifest" element={<Manifest/>}/>
        
        <Route path="/bus" element={<BusList/>}/>
        <Route path="/bus-repo" element={<BusList/>}/>
        <Route path="/bus/:id" element={<BusDetails/>}/>
        <Route path="/bus-repo/:id" element={<BusDetails/>}/>
        
        <Route path="/busao-0800" element={<Busao0800/>}/>
        
        {/*TODO: componente para permitir acesso ao projeto sem verificação captcha - implementar! Considerar que vários componentes usados na formação da página precisam de interação com banco de dados para funcionar, sem captcha, eles não vão funcionar como devem e não há tratamento para isso...*/}
        <OpenForAll>
          <Route path="/development" element={<Development/>}/>
          <Route path="/terms-of-service" element={<TermsOfService/>}/>
        </OpenForAll>
      </Routes>
    </AppLayout>
  );
};

function OpenForAll({children}) {
  return <>{children}</>
}

export default AppRouter;
