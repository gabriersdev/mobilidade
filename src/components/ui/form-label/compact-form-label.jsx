import PropTypes from "prop-types";
import {FormLabel as BSFormLabel} from "react-bootstrap";

function CompactFormLabel({props, children}) {
  return (
    <BSFormLabel component="label" column="sm" className="fs-6 m-0 p-0 mb-2" {...props}>
      {children}
    </BSFormLabel>
  );
}

CompactFormLabel.propTypes = {
  props: PropTypes.shape({}),
  children: PropTypes.node.isRequired,
};

export default CompactFormLabel;
