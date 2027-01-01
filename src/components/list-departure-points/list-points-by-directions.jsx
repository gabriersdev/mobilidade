import {useContext, useEffect} from "react";

import {Context as LineContext} from "@/components/line/line-context-obj.js";
import AccordionItem from "@/components/ui/accordion/accordion-item.jsx";
import ChangeIndicator from "@/components/ui/change-indicator/change-indicator.jsx";
import DeparturePointList from "./departure-point-list.jsx";
import {DeparturePointsDataContext} from "./departure-points-context-obj.js";
import DirectionTitle from "./direction-title.jsx";

const ListPointsByDirections = () => {
  const {
    uniqueDirections,
    departure_location,
    destination_location,
    departurePointsByDirection,
    changesByDirection,
    paginationCurrentPages,
    handlePageChange,
  } = useContext(DeparturePointsDataContext);
  const {setFirstPointByDirection} = useContext(LineContext);
  
  useEffect(() => {
    uniqueDirections.forEach((direction, i) => {
      const firstPoint = departurePointsByDirection[i]?.[0];
      if (firstPoint) {
        setFirstPointByDirection((prev) => ({
          ...prev,
          [direction]: firstPoint,
        }));
      }
    });
  }, [uniqueDirections, departurePointsByDirection, setFirstPointByDirection]);
  
  return uniqueDirections.map((direction, i) => (
    <AccordionItem
      key={i}
      title={
        <DirectionTitle
          direction={direction}
          departure={departure_location}
          destination={destination_location}
        />
      }
      eventKey={i.toString()}
    >
      <ul className="list-line-content list-group d-flex gap-2 ms-md-3">
        <DeparturePointList
          points={departurePointsByDirection[i]}
          directionIndex={i}
          currentPage={paginationCurrentPages[i] || 1}
          onPageChange={(page) => handlePageChange(i, page)}
        />
      </ul>
      
      <div className="d-flex gap-2 flex-wrap align-items-center mt-4">
        <ChangeIndicator
          kind="departure-points"
          change={changesByDirection?.[direction] ?? null}
        />
        
        <span className="d-inline-block text-muted text-small">
          {departurePointsByDirection[i].length.toLocaleString()} pontos de paradas neste sentido.
        </span>
      </div>
    </AccordionItem>
  ));
};

export default ListPointsByDirections;
