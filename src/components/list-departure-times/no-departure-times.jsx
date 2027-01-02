import {useContext} from "react";
import moment from "moment";
import PropTypes from "prop-types";

import Alert from "@/components/ui/alert/alert.jsx";
import {ThemeContext} from "@/components/ui/theme-context/theme-context-obj.js";
import Utils from "@/lib/classes/Utils.js";
import {dateConfigs} from "@/resources/resources.js";
import {TimeContext} from "./departure-time-context-obj.js";

moment.locale(dateConfigs.lang);

/**
 * Componente isolado para exibir o alerta de "nenhum horário de partida".
 * Lê o defaultEventKey específico do sentido atual para evitar conflito entre
 * sentidos com quadros de dias diferentes.
 *
 * Props:
 * - isFirst: boolean (exibe o alerta apenas para o primeiro item)
 */
function NoDepartureTimes({isFirst}) {
  const {defaultEventKey, defaultEventKeys} = useContext(TimeContext);
  const {direction, scope} = useContext(ThemeContext) || {};
  
  if (!isFirst) return null;
  
  const currentDayName = Utils.getCurrentDayGroupName(scope)[0];
  const directionDefaultEventKey = defaultEventKeys?.[direction] ?? defaultEventKey;
  
  const show = Array.isArray(directionDefaultEventKey) && directionDefaultEventKey.length === 0;
  
  if (!show) return null;
  
  return (
    <Alert variant={"warning"} dismissible={true}>
      <p className={"m-0 p-0"}>
        Essa linha {" "}
        <b>
          não possui horários de partida no quadro de horário de
          {" "}
          {
            // {['sábado', 'domingo'].includes(currentDayName) ? "aos" : "em"}*/}
            // {" "}
            (['dia útil'].includes(currentDayName) ? "dias úteis" : currentDayName.toString().replaceAll(",", " "))
            // (currentDayName.toString().endsWith("s") ? "" : "s")
          }.
        </b>
      </p>
    </Alert>
  );
}

NoDepartureTimes.propTypes = {
  isFirst: PropTypes.oneOfType([PropTypes.object, PropTypes.bool, PropTypes.number])
}

export default NoDepartureTimes;
