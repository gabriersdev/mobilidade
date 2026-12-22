import {useState} from "react";
import PropTypes from "prop-types";
import moment from "moment";
import {Badge, ListGroup} from "react-bootstrap";

import Utils from "@/lib/classes/Utils.js";
import {numberConfigs} from "@/resources/resources.js";
import PaginationWithItems from "@/components/pagination-with-items/pagination-with-items.jsx";

function formatPercentDelta(rawPercent) {
  if (rawPercent === null || rawPercent === undefined || rawPercent === "") {
    return null;
  }
  const numeric = Number(rawPercent);
  if (Number.isNaN(numeric) || numeric === 0) {
    return null;
  }
  const formatted = Math.abs(numeric).toLocaleString(numberConfigs.lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return {
    isIncrease: numeric > 0,
    label: `${numeric > 0 ? "+" : "-"}${formatted}%`,
  };
}

function formatValidityPeriod(item) {
  const startMoment = item?.init_valid_fare
    ? moment(item.init_valid_fare, "YYYY-MM-DD HH:mm:ss")
    : null;
  const endMoment = item?.end_valid_fare
    ? moment(item.end_valid_fare, "YYYY-MM-DD HH:mm:ss")
    : null;

  if (startMoment?.isValid() && endMoment?.isValid()) {
    return `Vigente de ${startMoment.format("DD/MM/YYYY")} até ${endMoment.format("DD/MM/YYYY")}`;
  }
  if (startMoment?.isValid()) {
    return `Vigente desde ${startMoment.format("DD/MM/YYYY")}`;
  }
  return "Data de vigência não informada";
}

export default function FareHistoryDetails({history}) {
  const [currentPage, setCurrentPage] = useState(1);

  function handlePageChange(page) {
    setCurrentPage(page);
  }

  const items = history.map((item, index) => {
    const valueNum = Number(item?.value ?? 0);
    const hasPrevious = item?.previous_value !== null && item?.previous_value !== undefined;
    const percentInfo = formatPercentDelta(item?.increase_percent);
    const isCurrent = Boolean(Number(item?.is_current));

    return (
      <ListGroup.Item
        key={item?.fare_history_id ?? index}
        className={index !== 0 && (index % 10) !== 0 ? "border-top-0" : "border-top"}
      >
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="fw-semibold text-primary">
            {Utils.formatMoney(valueNum)}
          </span>
          {valueNum === 0 && (
            <Badge bg="success" pill>Gratuita</Badge>
          )}
          {isCurrent && (
            <Badge bg="primary" pill>Atual</Badge>
          )}
          {percentInfo && (
            <Badge
              bg=""
              pill
              className={
                percentInfo.isIncrease
                  ? "bg-danger-subtle text-danger-emphasis"
                  : "bg-success-subtle text-success-emphasis"
              }
            >
              {percentInfo.label}
            </Badge>
          )}
        </div>

        <span className="d-block text-body-tertiary">
          {Utils.renderText(formatValidityPeriod(item))}
        </span>

        {hasPrevious && (
          <small className="d-block text-body-secondary">
            Tarifa anterior: {Utils.formatMoney(Number(item.previous_value))}
          </small>
        )}
      </ListGroup.Item>
    );
  });

  return (
    <ListGroup>
      <PaginationWithItems
        items={items}
        itemsPerPage={10}
        currentPage={currentPage}
        onPageChange={handlePageChange}
      />
    </ListGroup>
  );
}

FareHistoryDetails.propTypes = {
  history: PropTypes.arrayOf(PropTypes.object).isRequired,
};
