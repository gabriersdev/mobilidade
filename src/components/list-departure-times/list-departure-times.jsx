import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import {AnimatePresence} from "framer-motion";
import Moment from "moment";

import Alert from "@/components/ui/alert/alert.jsx";
import AnimatedComponent from "@/components/ui/animated-component/animated-component.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import ListPlaceholder from "@/components/ui/list-placeholder/list-placeholder.jsx";
import {DepartureTimeContext} from "./departure-time-context.jsx";
import {sortOperationDaysByDirection} from "./departure-times-helpers.js";
import Intermediate from "./intermediate.jsx";
import useDepartureTimes from "./use-departure-times.js";

function ListDepartureTimes({line_id, departure_location, destination_location, variant, scope, isSuspended = false}) {
  const {data, observations, changesByDirection, error, isLoaded} = useDepartureTimes(line_id, variant);
  const [sortedDays, setSortedDays] = useState(null);
  const [processingError, setProcessingError] = useState(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    let isCancelled = false;

    async function processAndSortDays() {
      try {
        const result = await sortOperationDaysByDirection(data);
        if (!isCancelled) setSortedDays(result);
      } catch (err) {
        console.error("Erro ao processar os dias de operação:", err);
        if (!isCancelled) setProcessingError(err);
      }
    }

    processAndSortDays();
    return () => {
      isCancelled = true;
    };
  }, [data]);

  if (isLoaded) return <ListPlaceholder/>;
  if (error) return <AnimatedComponents><FeedbackError code={error.response?.status || 500} text={error.message} type="card"/></AnimatedComponents>;
  if (processingError) return <AnimatedComponents><Alert variant="danger"><span>Ocorreu um erro ao organizar os horários. Tente novamente mais tarde.</span></Alert></AnimatedComponents>;

  if (data.length === 0) {
    if (isSuspended) {
      return (
        <AnimatedComponents>
          <Alert variant="warning">
            <span>Esta linha está temporariamente suspensa e não possui horários de partida disponíveis no momento.</span>
          </Alert>
        </AnimatedComponents>
      );
    }
    return <AnimatedComponents><Alert variant="info"><span>Não localizamos horários para esta linha.</span></Alert></AnimatedComponents>;
  }

  if (!sortedDays) return <div>Organizando horários...</div>;

  return (
    <AnimatePresence mode="wait">
      <AnimatedComponent>
        <DepartureTimeContext>
          <Intermediate
            data={data}
            observations={observations}
            changesByDirection={changesByDirection}
            line_id={line_id}
            departure_location={departure_location}
            destination_location={destination_location}
            sortedDays={sortedDays}
            type={variant?.type || "current"}
            scope={scope}
          />
        </DepartureTimeContext>
      </AnimatedComponent>
    </AnimatePresence>
  );
}

ListDepartureTimes.propTypes = {
  line_id: PropTypes.number.isRequired,
  departure_location: PropTypes.string.isRequired,
  destination_location: PropTypes.string.isRequired,
  variant: PropTypes.shape({
    type: PropTypes.oneOf(["history", "current"]),
    departureTimeDate: PropTypes.oneOfType([PropTypes.string, Moment]),
  }),
  scope: PropTypes.any,
  isSuspended: PropTypes.bool,
};

export {ListDepartureTimes};
