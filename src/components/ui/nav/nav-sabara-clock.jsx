import PropTypes from "prop-types";
import {OverlayTrigger, Tooltip} from "react-bootstrap";
import {Link} from "react-router-dom";

import Utils from "@/lib/classes/Utils.js";
import {NAV_BREAKPOINTS} from "@/resources/constants.js";

function NavSabaraClock({sabaraTime, width, onNavigate}) {
  const [weekDay, datePart, timePart] = (sabaraTime || "").split(" ");

  return (
    <OverlayTrigger
      overlay={
        <Tooltip placement="bottom">
          <p className="m-0 p-0 text-small">
            {Utils.translateWeekDay(weekDay, {suffix: true})}, {Utils.renderText(datePart)}
          </p>
        </Tooltip>
      }
    >
      <Link
        to="/sabara"
        onClick={onNavigate}
        className={`d-flex flex-row align-items-center gap-1 text-decoration-none ${width > NAV_BREAKPOINTS.STICKY_DESKTOP ? "mx-2" : "mt-2 mx-0"}`}
      >
        <span className="text-body-secondary d-inline-block">Sabará</span>
        <i style={{fontSize: "2px"}} className="bi bi-circle-fill" aria-hidden="true"></i>
        <div className="text-body-secondary d-none d-sm-inline-block">
          <span className="text-uppercase">{Utils.renderText(datePart)}</span>
          <span> {timePart}</span>
        </div>
        <div className="text-body-secondary d-inline-block d-sm-none">
          <span className="text-uppercase">{Utils.renderText(datePart?.normalize("NFD"))}</span>
          <span> {timePart}</span>
        </div>
      </Link>
    </OverlayTrigger>
  );
}

NavSabaraClock.propTypes = {
  sabaraTime: PropTypes.string,
  width: PropTypes.number.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

export default NavSabaraClock;
