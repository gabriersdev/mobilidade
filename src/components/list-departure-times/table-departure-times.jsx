import {useContext, useEffect, useMemo, useState} from "react";
import PropTypes from "prop-types";
import moment from "moment";
import {Table as BootstrapTable} from "react-bootstrap";

import {ThemeContext} from "@/components/ui/theme-context/theme-context-obj.js";
import {TIMING} from "@/resources/constants.js";
import {TimeContext} from "./departure-time-context-obj.js";
import TableRow from "./table-row.jsx";

function TableDepartureTimes({content, tableIndex}) {
  const {directionName, direction, type} = useContext(ThemeContext);
  const {defaultEventKey, defaultEventKeys} = useContext(TimeContext);
  const {data: listData, dayName} = content;

  const resolvedType = type || "current";
  const directionDefaultEventKey = defaultEventKeys?.[direction] ?? defaultEventKey;
  const shouldTickClock = resolvedType !== "history" && tableIndex.toString() === directionDefaultEventKey?.[0];

  const [currentTime, setCurrentTime] = useState(() => moment().format("HH:mm"));

  // Um único relógio por tabela ativa evita criar um setInterval para cada horário renderizado
  useEffect(() => {
    if (!shouldTickClock) return;

    const syncClock = () => {
      const next = moment().format("HH:mm");
      setCurrentTime((prev) => (prev === next ? prev : next));
    };

    syncClock();
    const intervalId = setInterval(syncClock, TIMING.CLOCK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [shouldTickClock]);

  const groupedData = useMemo(() => {
    const groupByHour = listData.reduce((groups, item) => {
      const hourPrefix = item.departureTime ? item.departureTime.slice(0, 2) : "00";
      if (!groups[hourPrefix]) {
        groups[hourPrefix] = [];
      }
      groups[hourPrefix].push(item);
      return groups;
    }, {});

    return Object.keys(groupByHour)
      .sort()
      .map((hourPrefix) => groupByHour[hourPrefix]);
  }, [listData]);

  return (
    <BootstrapTable responsive className="table-line-content mb-0 pb-0">
      <tbody>
        {groupedData.map((row, index) => (
          <TableRow
            key={index}
            tableIndex={tableIndex}
            row={row}
            directionName={directionName}
            direction={direction}
            dayName={dayName}
            type={resolvedType}
            currentTime={currentTime}
          />
        ))}
      </tbody>
    </BootstrapTable>
  );
}

TableDepartureTimes.propTypes = {
  content: PropTypes.shape({
    data: PropTypes.array.isRequired,
    dayName: PropTypes.string.isRequired,
  }).isRequired,
  tableIndex: PropTypes.number.isRequired,
};

export default TableDepartureTimes;
