import PropTypes from "prop-types";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import {resolveChangeIndicatorMeta} from "./change-indicator-utils.js";

function ChangeIndicator({kind, change}) {
  const {status, iconClass, message} = resolveChangeIndicatorMeta(kind, change);

  return (
    <OverlayTrigger
      overlay={
        <Tooltip>
          <span className="text-small lh-base d-block text-balance">
            {message}
          </span>
        </Tooltip>
      }
    >
      <span
        data-change-status={status}
        aria-label={message}
        role="img"
      >
        <i className={iconClass} aria-hidden="true"></i>
      </span>
    </OverlayTrigger>
  );
}

ChangeIndicator.propTypes = {
  kind: PropTypes.oneOf(["departure-times", "departure-points"]).isRequired,
  change: PropTypes.shape({
    direction: PropTypes.number,
    status: PropTypes.oneOf(["increased", "decreased", "modified", "unchanged"]),
    hasPreviousData: PropTypes.bool,
    isWithinWindow: PropTypes.bool,
    currentCount: PropTypes.number,
    previousCount: PropTypes.number,
    delta: PropTypes.number,
    addedCount: PropTypes.number,
    removedCount: PropTypes.number,
    editedCount: PropTypes.number,
    lastModifiedDate: PropTypes.string,
    windowDays: PropTypes.number,
  }),
};

export default ChangeIndicator;
