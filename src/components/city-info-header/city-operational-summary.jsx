import {Placeholder} from "react-bootstrap";
import PropTypes from "prop-types";
import {Link} from "react-router-dom";

import {numberConfigs} from "@/resources/resources.js";

function formatActiveLinesLabel(count) {
  if (count <= 0) {
    return "Nenhuma linha ativa no momento";
  }
  
  const formattedCount = count.toLocaleString(numberConfigs.lang);
  return `${formattedCount} ${count === 1 ? "linha ativa no momento" : "linhas ativas no momento"}`;
}

function formatScheduledDeparturesLabel(count) {
  if (count <= 0) {
    return "Nenhuma partida prevista para hoje";
  }
  
  const formattedCount = count.toLocaleString(numberConfigs.lang);
  return `${formattedCount} ${count === 1 ? "partida prevista para hoje" : "partidas previstas para hoje"}`;
}

function CityOperationalSummary({summary, loading, error}) {
  if (loading) {
    return (
      <div
        className="d-flex flex-wrap align-items-center gap-2 mt-3"
        aria-busy="true"
        aria-label="Carregando resumo operacional da cidade"
      >
        <Placeholder animation="glow" as="span">
          <Placeholder className="rounded-2 d-inline-block" style={{width: "165px", height: "28px"}}/>
        </Placeholder>
        <Placeholder animation="glow" as="span">
          <Placeholder className="rounded-2 d-inline-block" style={{width: "215px", height: "28px"}}/>
        </Placeholder>
      </div>
    );
  }
  
  if (error || !summary) {
    return (
      <p className="mb-0 mt-2 text-body-secondary small">
        Não foi possível carregar o resumo operacional da cidade no momento.
      </p>
    );
  }
  
  const activeLinesCount = Number(summary.active_lines_count || 0);
  const scheduledDeparturesCount = Number(summary.scheduled_departures_today_count || 0);
  
  return (
    <div className="d-flex flex-column mt-3">
      <span aria-label="Resumo operacional da cidade">
        Sobre o Transporte Público, existem {formatActiveLinesLabel(activeLinesCount)} na cidade e {formatScheduledDeparturesLabel(scheduledDeparturesCount)}.
      </span>
      <span>
        Consulte as <Link to={"/lines"}>informações das linhas clicando aqui.</Link> Acompanhe também <Link to={"/live"}>as partidas e os deslocamentos dos veículos ao vivo.</Link>
      </span>
    </div>
  );
}

CityOperationalSummary.propTypes = {
  summary: PropTypes.shape({
    active_lines_count: PropTypes.number,
    scheduled_departures_today_count: PropTypes.number,
  }),
  loading: PropTypes.bool,
  error: PropTypes.any,
};

export default CityOperationalSummary;
