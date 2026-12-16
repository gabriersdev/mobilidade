import {useState} from 'react';
import {Modal} from 'react-bootstrap';
import PropTypes from 'prop-types';

import ReportForm from "@/components/report/report-form.jsx";
import {reportOptions} from "@/resources/report-options.js";

function ReportBugModal({show, onHide}) {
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
            <span className={"me-1 fw-normal"}>Informar um erro</span>
            <i className="bi bi-bug"></i>
          </button>
        </div>
      )}

      <Modal show={showModal} backdrop={"static"} keyboard={false} onHide={handleCloseModal}>
        <Modal.Header closeButton className={"border-0"}>
          <Modal.Title className={"fw-semibold"} style={{fontSize: "1.35rem"}}>Informar um erro</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ReportForm handleCloseModal={handleCloseModal} options={reportOptions}/>
        </Modal.Body>
      </Modal>
    </>
  );
}

ReportBugModal.propTypes = {
  show: PropTypes.bool,
  onHide: PropTypes.func
};

export default ReportBugModal;
