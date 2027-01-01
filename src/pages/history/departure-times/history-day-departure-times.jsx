import {useEffect, useMemo} from "react";
import moment from "moment";
import {Button} from "react-bootstrap";
import {Link, useLocation, useParams} from "react-router-dom";

import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";
import {ListDepartureTimes} from "@/components/list-departure-times/list-departure-times.jsx";
import Alert from "@/components/ui/alert/alert.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import ListPlaceholder from "@/components/ui/list-placeholder/list-placeholder.jsx";
import Title from "@/components/ui/title/title.jsx";
import {useHistoryData} from "@/hooks/use-history-data.jsx";
import Utils from "@/lib/classes/Utils.js";
import {formatHistoryDayPtBr, formatLineBreadcrumbLabel, formatLineHistoryTitle} from "@/lib/history-utils.js";
import {dateConfigs} from "@/resources/resources.js";

const useBreadcrumb = bcAll.useBreadcrumb;

moment.locale(dateConfigs.lang);

export default function HistoryDayDepartureTimes() {
  const {id} = useParams();
  const {pathname} = useLocation();

  const departureTimeDate = id;
  const departureTimeDateIsValid = departureTimeDate.match(/^(\d+)X(\d+)X(\d+)$/) || false;

  const departureTimeDateFormatted = departureTimeDate.split("X").toReversed().join(".");
  const departureTimeDateIso = departureTimeDate.split("X").join("-");
  const departureTimeMomentInstance = moment(`${departureTimeDateIso}T00:00:00-03:00`);
  const historyVariant = useMemo(() => ({
    type: "history",
    departureTimeDate: departureTimeDateIso,
  }), [departureTimeDateIso]);

  const pathSegments = pathname.split("/");
  const lineId = pathSegments[pathSegments.length - 2];

  const {setLabel} = useBreadcrumb();
  const {error, loaded, data, lineData} = useHistoryData(Utils.checkIsValid(lineId) ? lineId : null, null);

  useEffect(() => {
    document.title = "Mobilidade - Histórico de horários";

    setLabel("history", "Histórico");
    setLabel("departure-times", "Horários de partida");

    if (lineData?.[0]) {
      setLabel(lineId, formatLineBreadcrumbLabel(lineData[0]));
    }

    if (departureTimeDate && departureTimeDateIsValid) {
      setLabel(id, departureTimeDateFormatted);
    }
  }, [lineData, departureTimeDate, departureTimeDateIsValid, lineId, id, departureTimeDateFormatted, setLabel]);

  if (!lineId || !Utils.checkIsValid(lineId)) {
    return <Alert variant="danger" margin="mt-0">O id da linha não foi informado.</Alert>;
  }
  if (!Utils.checkIsValid(departureTimeDate.replace(/\D/, ""))) {
    return <Alert variant="danger" margin="mt-0">A data do histórico não foi informada.</Alert>;
  }
  if (!departureTimeDateIsValid) {
    return <Alert variant="danger" margin="mt-0">A data do histórico não é válida.</Alert>;
  }
  if (loaded) return <ListPlaceholder variant="history-header"/>;

  if (error) {
    console.error(error);
    return <FeedbackError code={error.response ? error.response.status || 500 : 500} text={error.message} type="card"/>;
  }

  if (data.length === 0) {
    return <Alert variant="danger" margin="mt-0">Histórico não localizado.</Alert>;
  }

  if (!departureTimeMomentInstance.isValid()) return null;

  const dayFormatted = formatHistoryDayPtBr(departureTimeMomentInstance);
  const line = lineData?.[0];

  return (
    <AnimatedComponents>
      <h1 className="m-0 p-0"><span className="text-body-secondary">Histórico de horários</span></h1>
      <Link to={`/lines/${lineId}`} className="text-decoration-none">
        <Title type="h2" classX=" fs-3 d-inline mt-1 p-0 d-block mb-0">
          <span className="d-block text-body" style={{fontSize: "inherit"}}>{formatLineHistoryTitle(line)}</span>
        </Title>
      </Link>

      <h1 className="m-0 p-0">
        <span className="d-block fs-6 text-body-secondary mt-2 mb-3" style={{fontSize: "inherit"}}>
          Snapshot dos horários de partida em {dayFormatted}
        </span>
      </h1>

      <Alert variant="warning">
        <p className="m-0">
          Você está vendo horários da linha {line?.["line_number"] || ""} que{" "}
          <b>foram atualizados em {dayFormatted}.</b>{" "}
          <Link to={`/lines/${lineId}`} className="text-warning-emphasis">
            Clique aqui para visualizar os horários de partidas atuais.
          </Link>
        </p>
      </Alert>

      <section className="d-flex flex-column gap-4 gap-sm-5 align-items-start mt-5">
        {lineData && (
          <ListDepartureTimes
            line_id={parseInt(lineId, 10)}
            departure_location={line?.["departure_location"]}
            destination_location={line?.["destination_location"]}
            variant={historyVariant}
          />
        )}
      </section>

      <Link to={`/lines/${lineId}`} className="d-inline-flex mt-3 text-decoration-none">
        <Button variant="primary">Veja todas as informações da linha {line?.["line_number"] ?? ""}</Button>
      </Link>
    </AnimatedComponents>
  );
}
