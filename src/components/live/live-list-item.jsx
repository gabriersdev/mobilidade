import PropTypes from "prop-types";
import moment from "moment";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import {Link} from "react-router-dom";

import Title from "@/components/ui/title/title.jsx";
import Utils from "@/lib/classes/Utils.js";
import LiveNextDeparture from "./live-next-departure.jsx";
import LiveShowItem from "./live-show-item.jsx";

function formatDirectionRoute(item) {
  const direction = parseInt(item?.["direction"] ?? "-1", 10);
  const departure = Utils.renderText(item?.["departure_location"] ?? "");
  const destination = Utils.renderText(item?.["destination_location"] ?? "");

  if (direction === 0 || direction === 1) return `${departure} ⇄ ${destination}`;
  if (direction === 2) return `${destination} ⇄ ${departure}`;
  return "";
}

function LiveListItem({d, i, configs, getNextDepartureTimes}) {
  const nextTimes = getNextDepartureTimes(
    d?.["line_id"],
    d?.["expected_arrival_time"],
    d?.["departure_time_trip"],
    d?.["order_departure_point"]
  );
  const isInitialStop = (d?.["order_departure_point"] ?? -1) === 1;

  return (
    <li className={configs?.["showSomeDepartureStart"] && !isInitialStop ? "d-none" : ""}>
      <table className="table table-responsive">
        <tbody>
          <tr className="bg-body-secondary">
            <td className="bg-body-secondary" style={{width: `${3 * 32 + 16}px`, verticalAlign: "top"}}>
              <Link to={`/lines/${d?.["line_id"] ?? ""}`} className="text-decoration-none">
                <Title type="h3" classX=" fs-1 text-primary fw-bold m-0 p-0 line-clamp-1">
                  {d?.["line_number"] ?? "Linha"}
                </Title>
              </Link>
            </td>

            <td className="bg-body-secondary" style={{verticalAlign: "top"}}>
              <Link to={`/lines/${d?.["line_id"] ?? ""}`} className="text-decoration-none d-flex align-items-center justify-content-start">
                <div className="d-flex gap-2">
                  <Title type="h3" classX=" text-primary fs-3 fw-medium inter m-0 p-0 d-flex flex-column gap-1">
                    {formatDirectionRoute(d)}
                    <span>
                      {configs?.["showAdditionalInfo"] && (
                        <span className="fs-initial d-flex flex-wrap gap-1 opacity-75">
                          <i className="fst-normal text-small">Sentido {Utils.directionToText(d?.["direction"] ?? -1)?.toLowerCase()}.</i>
                          <i className="fst-normal text-small">Partida às {moment(d?.["departure_time_trip"]).format("HH:mm")}.</i>
                        </span>
                      )}
                    </span>
                  </Title>

                  <div className="d-flex align-items-start justify-content-center gap-1 mt-1">
                    {configs?.["showAdditionalInfo"] && Utils.getTodayHolidayData() && (
                      <OverlayTrigger overlay={<Tooltip><p className="m-0 p-0 text-small text-balance line-clamp-3">A linha está operando no horário de domingo e feriado. O horário possui observações.</p></Tooltip>}>
                        <i className="bi bi-exclamation-circle-fill text-"></i>
                      </OverlayTrigger>
                    )}
                    <OverlayTrigger overlay={<Tooltip><p className="m-0 p-0 text-small text-balance line-clamp-3">Somente desembarque. Linhas encerrando viagem.</p></Tooltip>}>
                      <i className="bi bi-arrow-down-left-circle-fill d-none"></i>
                    </OverlayTrigger>
                    <OverlayTrigger overlay={<Tooltip><p className="m-0 p-0 text-small text-balance line-clamp-3">Linhas partindo. Somente embarque.</p></Tooltip>}>
                      <i className="bi bi-arrow-up-right-circle-fill d-none"></i>
                    </OverlayTrigger>
                  </div>
                </div>

                <span className="d-none text-small opacity-50">
                  ({d?.["departure_time_trip"]}) | ({d?.["expected_arrival_time"]})
                </span>
              </Link>
            </td>
          </tr>

          <tr>
            <td className="bg-body-secondary" colSpan={2}>
              <div className="d-flex align-items-center flex-wrap gap-1">
                <LiveShowItem d={{...d, i}} configs={configs}/>

                <div>
                  <span className="text-muted text-small">
                    - às {moment(d?.["expected_arrival_time"]).format("HH:mm")}
                  </span>
                </div>
              </div>

              {configs?.["showAdditionalInfo"] && (
                <div>
                  <p className="text-small m-0 d-inline-flex align-items-center gap-1 flex-wrap lh-base">
                    <span className="text-muted">
                      <svg className="d-none d-sm-inline-block" style={{rotate: "180deg", marginRight: "0.125rem"}} xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="#BBBBBB" aria-hidden="true">
                        <path d="M860-240 500-480l360-240v480Zm-400 0L100-480l360-240v480Zm-80-240Zm400 0Zm-400 90v-180l-136 90 136 90Zm400 0v-180l-136 90 136 90Z"/>
                      </svg>
                      <i className="fst-normal">
                        <span>Depois</span>
                        {isInitialStop ? (!nextTimes.length ? ":" : " - sai") : (!nextTimes.length ? ":" : " - aproxima")}
                      </i>
                    </span>

                    <LiveNextDeparture times={nextTimes} lineId={d?.["line_id"]}/>
                  </p>
                </div>
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </li>
  );
}

LiveListItem.propTypes = {
  d: PropTypes.object.isRequired,
  i: PropTypes.number.isRequired,
  configs: PropTypes.object.isRequired,
  getNextDepartureTimes: PropTypes.func.isRequired,
};

export default LiveListItem;
