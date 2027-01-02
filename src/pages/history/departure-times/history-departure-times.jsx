import {useCallback, useEffect, useMemo, useState} from "react";
import moment from "moment";
import {Button, ListGroup} from "react-bootstrap";
import {Link, useParams} from "react-router-dom";

import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";
import PaginationWithItems from "@/components/pagination-with-items/pagination-with-items.jsx";
import Alert from "@/components/ui/alert/alert.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import ListPlaceholder from "@/components/ui/list-placeholder/list-placeholder.jsx";
import Title from "@/components/ui/title/title.jsx";
import {useHistoryData} from "@/hooks/use-history-data.jsx";
import apiClient from "@/lib/axios-config.js";
import Utils from "@/lib/classes/Utils.js";
import {formatLineBreadcrumbLabel, formatLineHistoryTitle} from "@/lib/history-utils.js";
import {HISTORY_ITEMS_PER_PAGE} from "@/resources/constants.js";
import {dateConfigs} from "@/resources/resources.js";

const useBreadcrumb = bcAll.useBreadcrumb;

moment.locale(dateConfigs.locale);

export default function HistoryDepartureTimes() {
  const {id} = useParams();
  const {setLabel} = useBreadcrumb();
  const [currentPage, setCurrentPage] = useState(1);

  const fetchHistoryFn = useCallback(() => apiClient.get(`/history/lines/${id || "-1"}`), [id]);
  const {error, loaded, data, lineData} = useHistoryData(Utils.checkIsValid(id) ? id : null, fetchHistoryFn);

  useEffect(() => {
    document.title = "Mobilidade - Histórico de horários";

    setLabel("history", "Histórico");
    setLabel("departure-times", "Horários de partida");

    if (lineData?.[0]) {
      setLabel(id, formatLineBreadcrumbLabel(lineData[0]));
    }
  }, [lineData, id, setLabel]);

  const dataAll = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];

    return data.map((item, index) => {
      const updateDateStr = item?.["update_date"] ? String(item["update_date"]).slice(0, 10) : null;
      const updateMoment = updateDateStr ? moment(updateDateStr, "YYYY-MM-DD") : moment();
      const lastUpdateMoment = item?.["last_update"]
        ? moment(item["last_update"], "YYYY-MM-DD HH:mm:ss")
        : updateMoment;

      return (
        <ListGroup.Item
          as={Link}
          className={index !== 0 && (index % HISTORY_ITEMS_PER_PAGE) !== 0 ? "border-top-0" : "border-top"}
          to={`/history/departure-times/${id || 0}/${Utils.renderText(updateMoment.format("YYYY[X]MM[X]DD"))}`}
          key={index}
        >
          <span className="d-block text-primary">{Utils.renderText(Utils.diffToHuman(lastUpdateMoment))}</span>
          <span className="text-body-tertiary">{item?.["count_departure_times"]} horários atualizados</span>
        </ListGroup.Item>
      );
    });
  }, [data, id]);

  if (!Utils.checkIsValid(id)) return <Alert variant="danger" margin="mt-0">O id da linha não foi informado.</Alert>;
  if (loaded) return <ListPlaceholder variant="history-header"/>;

  if (error) {
    console.error(error);
    return <FeedbackError code={error.response ? error.response.status || 500 : 500} text={error.message} type="card"/>;
  }

  if (data.length === 0) {
    return <Alert variant="danger" margin="mt-0">Esta linha não tem histórico de horários.</Alert>;
  }

  return (
    <AnimatedComponents>
      <h1 className="m-0 p-0"><span className="text-body-secondary">Histórico de horários</span></h1>
      <Link to={`/lines/${id}`} className="text-decoration-none">
        <Title type="h2" classX=" fs-3 d-inline text-body mt-1 p-0 d-block">
          <span className="" style={{fontSize: "inherit"}}>
            {formatLineHistoryTitle(lineData?.[0])}
          </span>
        </Title>
      </Link>

      <section className="d-flex flex-column gap-4 gap-sm-5 align-items-start mt-5">
        <AnimatedComponents>
          <ListGroup>
            {dataAll.length > 0 && (
              <PaginationWithItems
                items={dataAll}
                itemsPerPage={HISTORY_ITEMS_PER_PAGE}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
              />
            )}
          </ListGroup>
        </AnimatedComponents>
      </section>

      <Link to={`/lines/${id}`} className="d-inline-flex mt-3 text-decoration-none">
        <Button variant="primary">Veja todas as informações da linha {lineData?.[0]?.["line_number"] ?? ""}</Button>
      </Link>
    </AnimatedComponents>
  );
}
