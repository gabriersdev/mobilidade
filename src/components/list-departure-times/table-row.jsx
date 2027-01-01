import {useContext} from "react";
import PropTypes from "prop-types";
import {Badge} from "react-bootstrap";

import data from "@/resources/data.js";
import {TimeContext} from "./departure-time-context-obj.js";
import DepartureTimeIndicator from "./departure-time-indicator.jsx";

function TableRow({row, directionName, direction, dayName, tableIndex, type, currentTime}) {
  const {defaultEventKey, defaultEventKeys, handlePointClick} = useContext(TimeContext);
  const directionDefaultEventKey = defaultEventKeys?.[direction] ?? defaultEventKey;
  const bootstrapBGColors = data.bootstrap.bg.colors;

  return (
    <tr>
      {row.map((item, timeOrder) => (
        <td
          key={`${item.departureTime}-${timeOrder}`}
          onClick={(e) =>
            handlePointClick(e, {
              time: item.departureTime,
              timeOrder,
              timeLength: row.length,
              directionName,
              direction,
              dayName,
              observations: item.observations?.map((observation) => ({
                abrev: observation.abrev,
                label: observation.label,
              })),
            })
          }
          style={{cursor: "pointer"}}
        >
          <div className="d-flex align-items-center">
            {item.departureTime}

            <DepartureTimeIndicator
              departureTime={item.departureTime}
              tableIndex={tableIndex}
              defaultEventKey={directionDefaultEventKey}
              type={type}
              currentTime={currentTime}
            />

            {item.observations?.map((observation, i) => (
              <Badge key={i} className="ms-1 rounded-pill" bg={bootstrapBGColors[observation.index]}>
                {observation.abrev}
              </Badge>
            ))}
          </div>
        </td>
      ))}
    </tr>
  );
}

TableRow.propTypes = {
  row: PropTypes.array.isRequired,
  directionName: PropTypes.string.isRequired,
  direction: PropTypes.number.isRequired,
  dayName: PropTypes.string.isRequired,
  tableIndex: PropTypes.number.isRequired,
  type: PropTypes.oneOf(["history", "current"]),
  currentTime: PropTypes.string,
};

export default TableRow;
