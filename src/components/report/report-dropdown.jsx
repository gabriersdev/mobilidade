import {useState} from 'react';
import {Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'react-bootstrap';

import ReportBugModal from './report-bug-modal.jsx';
import ReportIncidentModal from './report-incident-modal.jsx';

function ReportDropdown() {
  const [showBugModal, setShowBugModal] = useState(false);
  const [showIncidentModal, setShowIncidentModal] = useState(false);

  return (
    <>
      <Dropdown>
        <DropdownToggle variant="secondary" size="sm">
          <span>Reportar</span>
        </DropdownToggle>

        <DropdownMenu>
          <DropdownItem as="button" type="button" onClick={() => setShowBugModal(true)}>
            <span className="me-1 fw-normal">Informar um erro</span>
            <i className="bi bi-bug"></i>
          </DropdownItem>
          <DropdownItem as="button" type="button" onClick={() => setShowIncidentModal(true)}>
            <span className="me-1">Informar um incidente</span>
            <i className="bi bi-fire"></i>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>

      {/* Modais fora do Dropdown evitam que eventos sinteticos via Portal (ex: tecla Espaco na textarea) sejam interceptados pelo DropdownItem */}
      <ReportBugModal show={showBugModal} onHide={() => setShowBugModal(false)}/>
      <ReportIncidentModal show={showIncidentModal} onHide={() => setShowIncidentModal(false)}/>
    </>
  );
}

export default ReportDropdown;
