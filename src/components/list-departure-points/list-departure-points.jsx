import {useCallback, useMemo, useState} from "react";
import PropTypes from "prop-types";

import Accordion from "@/components/ui/accordion/accordion.jsx";
import Alert from "@/components/ui/alert/alert.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import ListPlaceholder from "@/components/ui/list-placeholder/list-placeholder.jsx";
import {DeparturePointsDataContext} from "./departure-points-context-obj.js";
import {DeparturePointsContext} from "./departure-points-context.jsx";
import ListPointsByDirections from "./list-points-by-directions.jsx";
import OffCanvasDeparturePoints from "./off-canvas-departure-points.jsx";
import {useDeparturePoints} from "./use-departure-points.js";

function ListDeparturePoints({line_id, departure_location, destination_location}) {
  const {data, changesByDirection, error, isLoaded} = useDeparturePoints(line_id);
  const [paginationCurrentPages, setPaginationCurrentPages] = useState({});

  const handlePageChange = useCallback((key, page) => {
    setPaginationCurrentPages((prev) => ({...prev, [key]: page}));
  }, []);

  const {uniqueDirections, departurePointsByDirection} = useMemo(() => {
    const sortedPoints = data.toSorted((a, b) => a.order_departure_point - b.order_departure_point);
    const directions = [...new Set(data.map((item) => item.direction))];
    const grouped = directions.map((direction) =>
      sortedPoints.filter((item) => item.direction === direction)
    );
    return {uniqueDirections: directions, departurePointsByDirection: grouped};
  }, [data]);

  const contextValue = useMemo(
    () => ({
      departure_location,
      destination_location,
      uniqueDirections,
      departurePointsByDirection,
      changesByDirection,
      paginationCurrentPages,
      handlePageChange,
    }),
    [
      departure_location,
      destination_location,
      uniqueDirections,
      departurePointsByDirection,
      changesByDirection,
      paginationCurrentPages,
      handlePageChange,
    ]
  );

  if (isLoaded) return <ListPlaceholder/>;

  if (error) {
    return (
      <AnimatedComponents>
        <div>Erro: {error.message}</div>
      </AnimatedComponents>
    );
  }

  if (data.length === 0) {
    return (
      <AnimatedComponents>
        <Alert variant="info"><span>Não localizamos pontos de parada para esta linha.</span></Alert>
      </AnimatedComponents>
    );
  }

  return (
    <DeparturePointsContext>
      <DeparturePointsDataContext.Provider value={contextValue}>
        <Accordion id="departure-points-data">
          <OffCanvasDeparturePoints/>
          <ListPointsByDirections/>
          <div className="mt-2">
            <p className="d-block text-body-tertiary text-small m-0 p-0 text-balance">
              Os pontos de partida são atualizados ocasionalmente via integração com o Moovit.
            </p>
          </div>
        </Accordion>
      </DeparturePointsDataContext.Provider>
    </DeparturePointsContext>
  );
}

ListDeparturePoints.propTypes = {
  line_id: PropTypes.number.isRequired,
  departure_location: PropTypes.string.isRequired,
  destination_location: PropTypes.string.isRequired,
};

export {ListDeparturePoints};
