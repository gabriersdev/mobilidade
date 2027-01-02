import PropTypes from "prop-types";
import {Button} from "react-bootstrap";

import MonitorModal from "@/components/monitor/monitor-modal.jsx";
import ReportDropdown from "@/components/report/report-dropdown.jsx";
import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import LineIdentificationShareButton from "./line-identification-share-button.jsx";

function LineIdentificationActions({reportContact, line}) {
  return (
    <div className="d-flex align-items-center gap-2 flex-wrap order-3">
      <LineIdentificationShareButton line={line}/>
      <MonitorModal/>

      {reportContact && (
        <ExternalLink className="outline-none" to={reportContact || "#"}>
          <Button size="sm" variant="warning">
            <span className="me-1">Reclamar</span>
            <i className="bi bi-arrow-up-right-square" aria-hidden="true"></i>
          </Button>
        </ExternalLink>
      )}

      <ExternalLink className="outline-none d-none" to="#">
        <Button size="sm" variant="secondary">
          <div className="d-inline-flex align-items-center gap-1">
            <div className="live-indicator">
              <div className="live-dot"></div>
            </div>
            <span>Linha ao vivo</span>
          </div>
        </Button>
      </ExternalLink>

      <ReportDropdown/>
    </div>
  );
}

LineIdentificationActions.propTypes = {
  reportContact: PropTypes.string,
  line: PropTypes.object,
};

export default LineIdentificationActions;
