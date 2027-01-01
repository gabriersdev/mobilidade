import {useMemo} from "react";
import PropTypes from "prop-types";
import {Badge, OverlayTrigger, Tooltip} from "react-bootstrap";
import {useLocation} from "react-router-dom";

import AccordionItem from "@/components/ui/accordion/accordion-item.jsx";
import Legend from "@/components/ui/legend/legend.jsx";
import SeeMore from "@/components/ui/see-more/see-more.jsx";
import Utils from "@/lib/classes/Utils.js";
import IntervalInfoPopover from "./interval-info-popover.jsx";
import NoDepartureTimes from "./no-departure-times.jsx";
import Table from "./table-departure-times.jsx";

function getAccordionItemClassName(index, totalItems) {
  const classes = ["border-top"];
  if (totalItems === 1) classes.push("border-bottom", "rounded");
  else if (index === 0) classes.push("border-bottom-0", "rounded-top");
  else if (index === totalItems - 1) classes.push("border-bottom", "rounded-bottom");
  else classes.push("border-bottom-0");
  return classes.join(" ");
}

function AccordionOperationDayItem({
  j,
  dayConverted,
  isToday,
  totalItems,
  departureTimesDay,
  directionName,
  observations,
  type,
}) {
  const navigation = useLocation();

  const infosIntervalDeparturesTimes = useMemo(
    () => (departureTimesDay.length ? Utils.compareIntervals(departureTimesDay) : 0),
    [departureTimesDay]
  );

  const tableContent = useMemo(
    () => ({
      data: departureTimesDay.map((item) => ({
        departureTime: Utils.formatTime(`2020-01-01 ${item["departure_time"]}`, "HH:mm"),
        observations: item.observations ? item.observations : null,
      })),
      directionName,
      dayName: dayConverted,
    }),
    [departureTimesDay, directionName, dayConverted]
  );

  const className = getAccordionItemClassName(j, totalItems);

  return (
    <div>
      <NoDepartureTimes isFirst={j === 0}/>
      <div>
        <AccordionItem
          eventKey={j.toString()}
          className={className}
          title={
            <div className="d-flex align-items-center gap-2 justify-content-between w-100 flex-wrap">
              <div className="d-flex align-items-center gap-2 justify-content-center">
                {dayConverted}{" "}
                {isToday && !navigation.pathname.startsWith("/history/") && (
                  <OverlayTrigger overlay={<Tooltip><span className="text-small lh-base d-block text-balance">Este é o itinerário de hoje</span></Tooltip>}>
                    <Badge bg="primary" className="rounded-pill border-0">HOJE</Badge>
                  </OverlayTrigger>
                )}
              </div>
              <div className="d-none d-md-flex align-items-center gap-2 justify-content-center me-2">
                <OverlayTrigger overlay={<Tooltip><span className="text-small lh-base d-block text-balance">Média do intervalo entre partidas</span></Tooltip>}>
                  <span className="text-primary-emphasis text-small opacity-75">~ {Utils.formatFriendlyDuration(infosIntervalDeparturesTimes?.avgIntervals ?? 0)}</span>
                </OverlayTrigger>
              </div>
            </div>
          }
        >
          <SeeMore height={225}>
            <Table
              content={tableContent}
              observations={observations}
              tableIndex={j}
            />

            <Legend items={observations} type={type || "current"}/>
          </SeeMore>

          <IntervalInfoPopover
            intervalInfo={infosIntervalDeparturesTimes}
            departuresCount={departureTimesDay.length}
            dayConverted={dayConverted}
          />
        </AccordionItem>
      </div>
    </div>
  );
}

AccordionOperationDayItem.propTypes = {
  j: PropTypes.number.isRequired,
  dayConverted: PropTypes.string.isRequired,
  isToday: PropTypes.bool.isRequired,
  totalItems: PropTypes.number.isRequired,
  departureTimesDay: PropTypes.array.isRequired,
  directionName: PropTypes.string.isRequired,
  observations: PropTypes.array,
  type: PropTypes.string,
};

export default AccordionOperationDayItem;
