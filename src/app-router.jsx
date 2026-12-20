import {Route, Routes} from 'react-router-dom';
import {useGlobalEffects} from '@/hooks/use-global-effects.js';
import {Company, DeparturePoints, Guide, HistoryDayDeparturePoints, HistoryDayDepartureTimes, HistoryDepartureTimes, HistoryFares, Home, Lines, Live, Privacy, SabaraInfo, Search} from "@/pages/index.d.ts";
import Busao0800 from "@/pages/busao-0800/busao-0800.jsx";
import BusDetails from "@/pages/bus-repo/bus-details.jsx";
import BusList from "@/pages/bus-repo/bus-list.jsx";
import OpenForAll from "@/components/captcha-verifier/open-for-all.jsx";
import RequireCaptcha from "@/components/captcha-verifier/require-captcha.jsx";
import {openRoutes} from "@/resources/open-routes.jsx";

function AppRouter() {
  useGlobalEffects();
  
  return (
    <Routes>
      {/* Rotas acessíveis sem verificação captcha */}
      <Route element={<OpenForAll/>}>
        {openRoutes.map(({path, element}) => (
          <Route key={path} path={path} element={element}/>
        ))}
      </Route>
      
      {/* Rotas que exigem verificação captcha */}
      <Route element={<RequireCaptcha/>}>
        <Route path="/" element={<Home/>}/>
        <Route path="/search" element={<Search/>}/>
        <Route path="/lines/:id?" element={<Lines/>}/>
        <Route path="/privacy" element={<Privacy/>}/>
        <Route path="/company/:id?" element={<Company/>}/>
        <Route path="/guide" element={<Guide/>}/>
        <Route path="/live" element={<Live/>}/>
        <Route path="/history/departure-times/:id" element={<HistoryDepartureTimes/>}/>
        <Route path="/history/departure-times/:id/:id" element={<HistoryDayDepartureTimes/>}/>
        <Route path="/history/fares/:id" element={<HistoryFares/>}/>
        <Route path="/history/departure-points/:id" element={<DeparturePoints/>}/>
        <Route path="/history/departure-points/:id/:date" element={<HistoryDayDeparturePoints/>}/>
        <Route path="/sabara" element={<SabaraInfo/>}/>
        
        <Route path="/bus" element={<BusList/>}/>
        <Route path="/bus-repo" element={<BusList/>}/>
        <Route path="/bus/:id" element={<BusDetails/>}/>
        <Route path="/bus-repo/:id" element={<BusDetails/>}/>
        
        <Route path="/busao-0800" element={<Busao0800/>}/>
      </Route>
    </Routes>
  );
}

export default AppRouter;
