import {useState} from 'react';
import {Modal} from 'react-bootstrap';
import PropTypes from 'prop-types';
import ReportForm from "@/components/report/report-form.jsx";
import {incidentOptions} from "@/resources/incident-options.js";

function ReportIncidentModal({show, onHide}) {
  const [internalShow, setInternalShow] = useState(false);

  const isControlled = show !== undefined;
  const showModal = isControlled ? show : internalShow;
  const handleShowModal = () => setInternalShow(true);
  const handleCloseModal = isControlled ? onHide : () => setInternalShow(false);

  return (
    <>
      {!isControlled && (
        <div>
          <button
            type="button"
            className={"bg-transparent border-0 p-0 text-body"}
            onClick={handleShowModal}
          >
            <span className={"me-1"}>Informar um incidente</span>
            <i className="bi bi-fire"></i>
          </button>
        </div>
      )}

      <Modal show={showModal} backdrop={"static"} keyboard={false} onHide={handleCloseModal}>
        <Modal.Header closeButton className={"border-0"}>
          <Modal.Title className={"fw-semibold"} style={{fontSize: "1.35rem"}}>Informar um incidente</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ReportForm handleCloseModal={handleCloseModal} options={incidentOptions}/>
        </Modal.Body>
      </Modal>
    </>
  );
}

ReportIncidentModal.propTypes = {
  show: PropTypes.bool,
  onHide: PropTypes.func
};

export default ReportIncidentModal;
