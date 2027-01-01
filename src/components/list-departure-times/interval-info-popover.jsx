import PropTypes from "prop-types";
import {Popover, PopoverBody, PopoverHeader} from "react-bootstrap";

import InfoPopover from "@/components/ui/info-popover/info-popover.jsx";
import Utils from "@/lib/classes/Utils.js";

function IntervalInfoPopover({intervalInfo, departuresCount, dayConverted}) {
  const formattedDay = dayConverted.substring(0, 1).toLowerCase() + dayConverted.substring(1);

  const summaryRows = [
    <>
      <i className="bi bi-slash-circle-fill text-primary-emphasis opacity-50 fs-inherit" aria-hidden="true"></i>{" "}
      Média: {Utils.formatFriendlyDuration(intervalInfo?.avgIntervals ?? 0)}
    </>,
    <>
      <i className="bi bi-arrow-up-circle-fill text-primary-emphasis opacity-50 fs-inherit" aria-hidden="true"></i>{" "}
      Maior intervalo: {Utils.formatFriendlyDuration(intervalInfo?.details?.maxInterval ?? 0)}
    </>,
    <>
      <i className="bi bi-arrow-down-circle-fill text-primary-emphasis opacity-50 fs-inherit" aria-hidden="true"></i>{" "}
      Menor intervalo: {Utils.formatFriendlyDuration(intervalInfo?.details?.minInterval ?? 0)}{" - "}
      incidência: {intervalInfo?.frequencyOccurrenceInterval?.[1] ?? 0} vezes
    </>,
  ];

  return (
    <InfoPopover
      className="mt-4"
      trigger={["hover", "focus"]}
      placement="top"
      overlay={
        <Popover placement="top">
          <PopoverHeader className="fw-medium">
            Intervalos entre partidas
          </PopoverHeader>
          <PopoverBody>
            <div className="text-small d-flex gap-1 flex-column">
              {summaryRows.map((item, i) => (
                <span key={i} className="text-ellipsis fs-inherit">
                  {item}
                </span>
              ))}
            </div>
          </PopoverBody>
        </Popover>
      }
    >
      <div className="d-flex flex-column gap-2 text-body-secondary text-small">
        <span className="d-block text-balance fs-inherit">
          {departuresCount.toLocaleString()} horários de partidas no horário de {formattedDay}.
        </span>
      </div>
    </InfoPopover>
  );
}

IntervalInfoPopover.propTypes = {
  intervalInfo: PropTypes.oneOfType([PropTypes.object, PropTypes.number]),
  departuresCount: PropTypes.number.isRequired,
  dayConverted: PropTypes.string.isRequired,
};

export default IntervalInfoPopover;
