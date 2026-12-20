import {useCallback, useEffect, useState} from "react";
import moment from "moment";
import {Button, ListGroup, Placeholder} from "react-bootstrap";
import {Link, useParams} from "react-router-dom";

import Utils from "@/lib/classes/Utils.js";
import apiClient from "@/lib/axios-config.js";
import {dateConfigs} from "@/resources/resources.js";
import {useHistoryData} from "@/hooks/use-history-data.jsx";

import Alert from "@/components/ui/alert/alert.jsx";
import Title from "@/components/ui/title/title.jsx";
import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import PaginationWithItems from "@/components/pagination-with-items/pagination-with-items.jsx";

const useBreadcrumb = bcAll.useBreadcrumb;

moment.locale(dateConfigs.lang);

function isNumericId(value) {
  return Boolean(value && /^\d+$/.test(String(value)));
}

function formatPointsSummary(item) {
  const total = Number(item?.count_departure_points) || 0;
  const activeCount = Number(item?.active_count) || 0;
  const inactiveCount = Number(item?.inactive_count) || 0;

  const baseText = `${total} ${total === 1 ? "ponto atualizado" : "pontos atualizados"}`;
  if (inactiveCount > 0 && activeCount > 0) {
    return `${baseText} (${activeCount} ativos, ${inactiveCount} inativos)`;
  }
  if (inactiveCount > 0 && activeCount === 0) {
    return `${baseText} (${inactiveCount === 1 ? "inativo" : "todos inativos"})`;
  }
  return baseText;
}

export default function DeparturePoints() {
  const {id} = useParams();
  const validId = isNumericId(id);
  const [currentPage, setCurrentPage] = useState(1);
  const {setLabel} = useBreadcrumb();

  const fetchHistoryFn = useCallback(
    () => apiClient.get(`/history/departure-points/${id}`),
    [id]
  );

  const {error, loaded, data, lineData} = useHistoryData(validId ? id : null, fetchHistoryFn);

  function handlePageChange(page) {
    setCurrentPage(page);
  }

  useEffect(() => {
    document.title = "Mobilidade - Histórico de pontos de parada";

    setLabel("history", "Histórico");
    setLabel("departure-points", "Pontos de parada");

    if (lineData?.[0]) {
      const line = lineData[0];
      const lineLabel = `${line.line_number || "Linha"} - ${line.line_name || ""}`.replaceAll("/", " ⇄ ");
      setLabel(id, lineLabel);
    } else if (!loaded && validId) {
      setLabel(id, `Linha #${id}`);
    }
  }, [lineData, id, loaded, validId, setLabel]);

  if (!validId) {
    return <Alert variant="danger" margin="mt-0">O id da linha não foi informado ou é inválido.</Alert>;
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

  const lineTitle = `Linha ${line.line_number} - ${line.departure_location} ⇄ ${line.destination_location}`.replaceAll("/", " ⇄ ");

  const historyItems = data.map((item, index) => {
    const updateDateStr = item?.update_date ? String(item.update_date).slice(0, 10) : null;
    const updateMoment = updateDateStr ? moment(updateDateStr, "YYYY-MM-DD") : moment();
    const lastUpdateMoment = item?.last_update
      ? moment(item.last_update, "YYYY-MM-DD HH:mm:ss")
      : updateMoment;

    const humanLabel = Utils.diffToHuman(lastUpdateMoment);
    const formattedDate = updateMoment.format("DD/MM/YYYY");
    const primaryLabel = humanLabel === formattedDate ? formattedDate : `${humanLabel} (${formattedDate})`;

    return (
      <ListGroup.Item
        as={Link}
        className={index !== 0 && (index % 10) !== 0 ? "border-top-0" : "border-top"}
        to={`/history/departure-points/${id}/${updateMoment.format("YYYY[X]MM[X]DD")}`}
        key={updateDateStr || index}
      >
        <span className="d-block text-primary">{Utils.renderText(primaryLabel)}</span>
        <span className="text-body-tertiary">{formatPointsSummary(item)}</span>
      </ListGroup.Item>
    );
  });

  return (
    <AnimatedComponents>
      <h1 className="m-0 p-0"><span className="text-body-secondary">Histórico de Pontos de Parada</span></h1>
      <Link to={`/lines/${id}`} className="text-decoration-none">
        <Title type="h2" classX=" fs-3 d-inline mt-1 text-body p-0 d-block mb-0">
          <span className="d-block" style={{fontSize: "inherit"}}>{lineTitle}</span>
        </Title>
      </Link>

      <section className="d-flex flex-column gap-4 gap-sm-5 mt-5 align-items-start">
        {historyItems.length === 0 ? (
          <Alert variant="info" margin="mt-0">Esta linha não tem histórico de pontos de parada.</Alert>
        ) : (
          <AnimatedComponents>
            <ListGroup>
              <PaginationWithItems
                items={historyItems}
                itemsPerPage={10}
                currentPage={currentPage}
                onPageChange={handlePageChange}
              />
            </ListGroup>
          </AnimatedComponents>
        )}
      </section>

      <Link to={`/lines/${id}`} className="d-inline-flex mt-3 text-decoration-none">
        <Button variant="primary">Veja todas as informações da linha {line.line_number ?? ""}</Button>
      </Link>
    </AnimatedComponents>
  );
}
