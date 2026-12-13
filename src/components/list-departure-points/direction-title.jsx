import PropTypes from 'prop-types';
import Utils from '@/lib/classes/Utils.js';

const DirectionTitle = ({direction, departure, destination}) => {
  return <>{Utils.getDirectionTitle(direction, departure, destination)}</>;
};

DirectionTitle.propTypes = {
  direction: PropTypes.number.isRequired,
  departure: PropTypes.string.isRequired,
  destination: PropTypes.string.isRequired,
};

export default DirectionTitle;
