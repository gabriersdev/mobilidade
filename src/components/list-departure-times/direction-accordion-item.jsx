import PropTypes from 'prop-types';

import AccordionItem from '@/components/ui/accordion/accordion-item.jsx';
import {ThemeContext} from '@/components/ui/theme-context/theme-context-obj.js';
import DirectionTitle from '@/components/list-departure-points/direction-title.jsx';
import ChangeIndicator from '@/components/ui/change-indicator/change-indicator.jsx';

import AccordionOperationDays from './accordion-operation-days.jsx';

function DirectionAccordionItem({
  direction,
  departure_location,
  destination_location,
  eventKey,
  departureTimes,
  sortedDays,
  observations,
  directionChange = null,
  type,
  scope,
}) {
  const directionDepartureTimes = departureTimes.filter(
    (item) => item.direction === direction
  );

  return (
    <AccordionItem
      title={
        <DirectionTitle
          direction={direction}
          departure={departure_location}
          destination={destination_location}
        />
      }
      eventKey={eventKey}
    >
      <ThemeContext.Provider
        value={{
          departureTimes: directionDepartureTimes,
          uniqueDaysForDirection: sortedDays,
          index: eventKey,
          direction,
          directionName: (
            <DirectionTitle
              direction={direction}
              departure={departure_location}
              destination={destination_location}
            />
          ),
          departureLocation: departure_location,
          departureDestination: destination_location,
          observations,
          type,
          scope,
        }}
      >
        <AccordionOperationDays/>
        <div className="d-flex gap-2 align-items-center mt-4">
          {type !== 'history' && (
            <ChangeIndicator
              kind="departure-times"
              change={directionChange}
            />
          )}
          <span className="text-body-secondary line-clamp-1 text-small">
            {directionDepartureTimes.length.toLocaleString()} horários de partidas neste sentido.
          </span>
        </div>
      </ThemeContext.Provider>
    </AccordionItem>
  );
}

DirectionAccordionItem.propTypes = {
  direction: PropTypes.number.isRequired,
  departure_location: PropTypes.string.isRequired,
  destination_location: PropTypes.string.isRequired,
  eventKey: PropTypes.string.isRequired,
  departureTimes: PropTypes.array.isRequired,
  sortedDays: PropTypes.any.isRequired,
  observations: PropTypes.any.isRequired,
  directionChange: PropTypes.object,
  type: PropTypes.oneOf(['history', 'current']),
  scope: PropTypes.any,
};

export default DirectionAccordionItem;
