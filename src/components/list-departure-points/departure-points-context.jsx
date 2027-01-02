import {useCallback, useMemo, useState} from "react";
import PropTypes from "prop-types";

import {DPContext} from "./departure-points-context-obj.js";

function DeparturePointsContext({children}) {
  const [show, setShow] = useState(false);
  const [pointDataOffcanvas, setPointDataOffcanvas] = useState({});

  const handleClose = useCallback(() => setShow(false), []);
  const handleShow = useCallback(() => setShow(true), []);

  const handlePointClick = useCallback((e, {address, point_name, points_length, point_order, departure_point_id}) => {
    e.preventScroll = true;
    setPointDataOffcanvas({
      address,
      point_name,
      points_length,
      point_order,
      departure_point_id,
    });
    setShow(true);
  }, []);

  const contextValue = useMemo(
    () => ({show, pointDataOffcanvas, handleClose, handleShow, handlePointClick}),
    [show, pointDataOffcanvas, handleClose, handleShow, handlePointClick]
  );

  return (
    <DPContext.Provider value={contextValue}>
      {children}
    </DPContext.Provider>
  );
}

DeparturePointsContext.propTypes = {
  children: PropTypes.node,
};

export {DeparturePointsContext};
