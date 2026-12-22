import PropTypes from 'prop-types';
import Title from '@/components/ui/title/title.jsx';
import Print from '@/components/print/print.jsx';
import {ListDepartureTimes} from '@/components/list-departure-times/list-departure-times.jsx';
import {isLineSuspended} from '@/lib/line-status-utils.js';

const DepartureTimesSection = ({line}) => {
  const suspended = isLineSuspended(line);

  return (
    <section id="partidas" className="pt-3">
      <div className="d-flex flex-wrap justify-content-between align-items-start mb-2">
        <Title type="h3" classX="pb-2 text-body-secondary">Horários de partidas</Title>
        {!suspended && <Print variant="departure-times" lineId={line.line_id}/>}
      </div>
      <ListDepartureTimes
        line_id={line.line_id}
        departure_location={line.departure_location}
        destination_location={line.destination_location}
        scope={line.scope}
        isSuspended={suspended}
      />
    </section>
  );
};

DepartureTimesSection.propTypes = {
  line: PropTypes.object.isRequired,
};

export default DepartureTimesSection;
