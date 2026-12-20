import {useMemo, useState} from "react";
import PropTypes from "prop-types";
import {Badge} from "react-bootstrap";

import Utils from "@/lib/classes/Utils.js";
import Accordion from "@/components/ui/accordion/accordion.jsx";
import AccordionItem from "@/components/ui/accordion/accordion-item.jsx";
import DirectionTitle from "@/components/list-departure-points/direction-title.jsx";
import PaginationWithItems from "@/components/pagination-with-items/pagination-with-items.jsx";

function formatPointLabel(point) {
  const address = (point.address || "").trim();
  const pointName = (point.point_name || "").trim();
  const rawText = pointName ? `${address} - ${pointName}` : address;
  return rawText.replace(/\\/g, " - ");
}

export default function HistoryDeparturePointsList({points, departureLocation, destinationLocation}) {
  const [paginationCurrentPages, setPaginationCurrentPages] = useState({});

  const groupedByDirection = useMemo(() => {
    const sorted = [...points].sort((a, b) => {
      if (a.direction !== b.direction) return (a.direction ?? 0) - (b.direction ?? 0);
      return (a.order_departure_point ?? 0) - (b.order_departure_point ?? 0);
    });

    const groups = new Map();
    for (const point of sorted) {
      const direction = Number(point.direction ?? 0);
      if (!groups.has(direction)) {
        groups.set(direction, []);
      }
      groups.get(direction).push(point);
    }

    return Array.from(groups.entries());
  }, [points]);

  const defaultEventKeys = useMemo(
    () => groupedByDirection.map((_, index) => String(index)),
    [groupedByDirection]
  );

  function handlePageChange(directionIndex, page) {
    setPaginationCurrentPages((prev) => ({...prev, [directionIndex]: page}));
  }

  return (
    <div className="w-100">
      <Accordion id="history-departure-points-data" defaultEventKey={defaultEventKeys}>
        {groupedByDirection.map(([direction, directionPoints], index) => {
          const renderedItems = directionPoints.map((point) => (
            <li
              key={point.departure_point_id}
              className="list-group-item border-0 px-0 py-1 bg-transparent text-body"
            >
              <div className="d-flex flex-wrap align-items-center gap-2">
                <span>{Utils.renderText(formatPointLabel(point))}</span>
                {Number(point.active) === 0 && (
                  <Badge bg="secondary" pill>Inativo</Badge>
                )}
              </div>
              {point.observations && point.observations.trim() && (
                <small className="d-block text-body-secondary">{point.observations.trim()}</small>
              )}
            </li>
          ));

          return (
            <AccordionItem
              key={direction}
              eventKey={String(index)}
              title={
                <DirectionTitle
                  direction={direction}
                  departure={departureLocation}
                  destination={destinationLocation}
                />
              }
            >
              <ul className="list-line-content list-group d-flex gap-2 ms-md-3">
                <PaginationWithItems
                  items={renderedItems}
                  itemsPerPage={10}
                  currentPage={paginationCurrentPages[index] || 1}
                  onPageChange={(page) => handlePageChange(index, page)}
                />
              </ul>
              <span className="d-inline-block text-muted text-small mt-3">
                {directionPoints.length.toLocaleString()} {directionPoints.length === 1 ? "ponto registrado" : "pontos registrados"} nesta data neste sentido.
              </span>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}

HistoryDeparturePointsList.propTypes = {
  points: PropTypes.arrayOf(PropTypes.object).isRequired,
  departureLocation: PropTypes.string.isRequired,
  destinationLocation: PropTypes.string.isRequired,
};
