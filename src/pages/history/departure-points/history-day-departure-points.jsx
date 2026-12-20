import {useCallback, useEffect} from "react";
import moment from "moment";
import {Button, Placeholder} from "react-bootstrap";
import {Link, useParams} from "react-router-dom";

import Utils from "@/lib/classes/Utils.js";
import apiClient from "@/lib/axios-config.js";
import {dateConfigs} from "@/resources/resources.js";
import {useHistoryData} from "@/hooks/use-history-data.jsx";

import Alert from "@/components/ui/alert/alert.jsx";
import Title from "@/components/ui/title/title.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import HistoryDeparturePointsList from "@/components/departure-points-history/history-departure-points-list.jsx";
import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";

const useBreadcrumb = bcAll.useBreadcrumb;

moment.locale(dateConfigs.lang);

function parseHistoryDateParam(dateParam) {
  if (!dateParam || !/^(\d{4})X(\d{2})X(\d{2})$/.test(dateParam)) {
    return null;
  }
  const isoDate = dateParam.replaceAll("X", "-");
  const parsed = moment(`${isoDate}T00:00:00-03:00`);
  if (!parsed.isValid() || parsed.format("YYYY-MM-DD") !== isoDate) {
    return null;
  }
  return {
    isoDate,
    formattedDot: dateParam.split("X").toReversed().join("."),
    momentInstance: parsed,
  };
}

export default function HistoryDayDeparturePoints() {
  const {id, date} = useParams();
  const validLineId = Boolean(id && /^\d+$/.test(String(id)));
  const parsedDate = parseHistoryDateParam(date);
  const {setLabel} = useBreadcrumb();

  const fetchHistoryFn = useCallback(
    () => apiClient.post(`/history/departure-points/`, {
      id,
      departurePointDate: parsedDate?.isoDate,
    }),
    [id, parsedDate?.isoDate]
  );

  const {error, loaded, data, lineData} = useHistoryData(
    validLineId && parsedDate ? id : null,
    parsedDate ? fetchHistoryFn : null
  );

  useEffect(() => {
    document.title = "Mobilidade - Histórico de pontos de parada";

    setLabel("history", "Histórico");
    setLabel("departure-points", "Pontos de parada");

    if (lineData?.[0]) {
      const line = lineData[0];
      const lineLabel = `${line.line_number || "Linha"} - ${line.line_name || ""}`.replaceAll("/", " ⇄ ");
      setLabel(id, lineLabel);
    } else if (!loaded && validLineId) {
      setLabel(id, `Linha #${id}`);
    }

    if (date && parsedDate) {
      setLabel(date, parsedDate.formattedDot);
    }
  }, [lineData, id, date, parsedDate, loaded, validLineId, setLabel]);

  if (!validLineId) {
    return <Alert variant="danger" margin="mt-0">O id da linha não foi informado ou é inválido.</Alert>;
  }
  if (!date) {
    return <Alert variant="danger" margin="mt-0">A data do histórico não foi informada.</Alert>;
  }
  if (!parsedDate) {
    return <Alert variant="danger" margin="mt-0">A data do histórico não é válida.</Alert>;
  }

  if (loaded) {
    return (
      <AnimatedComponents>
        <Placeholder as="h1" animation="glow"><Placeholder xs={6}/></Placeholder>
        <Placeholder as="h2" animation="glow"><Placeholder xs={4}/></Placeholder>
      </AnimatedComponents>
    );
  }

  if (error) {
    console.error(error);
    return <FeedbackError code={error.response ? error.response.status || 500 : 500} text={error.message} type="card"/>;
  }

  const line = lineData?.[0];
  if (!line) {
    return <Alert variant="danger" margin="mt-0">Linha não encontrada.</Alert>;
  }

  const dayFormatted = `${Utils.renderText(parsedDate.momentInstance.format("DD"))} de ${Utils.translateMonth(parsedDate.momentInstance.format("MMMM")?.toLowerCase())} de ${parsedDate.momentInstance.format("YYYY")}`;
  const lineTitle = `Linha ${line.line_number} - ${line.departure_location} ⇄ ${line.destination_location}`.replaceAll("/", " ⇄ ");

  return (
    <AnimatedComponents>
      <h1 className="m-0 p-0"><span className="text-body-secondary">Histórico de Pontos de Parada</span></h1>
      <Link to={`/lines/${id}`} className="text-decoration-none">
        <Title type="h2" classX=" fs-3 d-inline mt-1 p-0 d-block mb-0">
          <span className="d-block text-body" style={{fontSize: "inherit"}}>{lineTitle}</span>
        </Title>
      </Link>

      <p className="fs-6 text-body-secondary mt-2 mb-3">
        Snapshot dos pontos de parada atualizados em {dayFormatted}
      </p>

      <Alert variant="warning">
        <p className="m-0">
          Você está vendo pontos de parada da linha {line.line_number || ""} que{" "}
          <b>foram atualizados em {dayFormatted}.</b>{" "}
          <Link to={`/lines/${id}#paradas`} className="text-warning-emphasis">
            Clique aqui para visualizar os pontos de parada atuais.
          </Link>
        </p>
      </Alert>

      <section className="d-flex flex-column gap-4 gap-sm-5 align-items-start mt-4 w-100">
        {data.length === 0 ? (
          <Alert variant="info" margin="mt-0">
            Nenhum ponto de parada encontrado para esta data.
          </Alert>
        ) : (
          <HistoryDeparturePointsList
            points={data}
            departureLocation={line.departure_location}
            destinationLocation={line.destination_location}
          />
        )}
      </section>

      <div className="d-flex flex-wrap gap-2 mt-4">
        <Link to={`/history/departure-points/${id}`} className="text-decoration-none">
          <Button variant="secondary">Ver todas as datas</Button>
        </Link>
        <Link to={`/lines/${id}`} className="text-decoration-none">
          <Button variant="primary">Veja todas as informações da linha {line.line_number ?? ""}</Button>
        </Link>
      </div>
    </AnimatedComponents>
  );
}
