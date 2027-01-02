import PropTypes from "prop-types";
import {Button} from "react-bootstrap";

import ReportDropdown from "@/components/report/report-dropdown.jsx";
import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import BusShareButton from "./bus-share-button.jsx";

function BusDetailsActions({vehicle}) {
  return (
    <div className="d-flex align-items-center gap-2 flex-wrap mt-2">
      <BusShareButton vehicle={vehicle}/>

      {vehicle.company?.reportContact && (
        <ExternalLink
          className="outline-none"
          to={vehicle.company.reportContact || "#"}
        >
          <Button size="sm" variant="warning">
            <span className="me-1">Reclamar</span>
            <i className="bi bi-arrow-up-right-square" aria-hidden="true"></i>
          </Button>
        </ExternalLink>
      )}

      <ReportDropdown/>
    </div>
  );
}

BusDetailsActions.propTypes = {
  vehicle: PropTypes.object.isRequired,
};

export default BusDetailsActions;
