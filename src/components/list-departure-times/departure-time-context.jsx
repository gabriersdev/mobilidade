import {useCallback, useMemo, useState} from "react";
import PropTypes from "prop-types";

import {TimeContext} from "./departure-time-context-obj.js";

function DepartureTimeContext({children}) {
  const [show, setShow] = useState(false);
  const [departureTimeOffCanvas, setDepartureTimeOffCanvas] = useState({});
  const [defaultEventKey, setDefaultEventKey] = useState([]);
  const [defaultEventKeys, setDefaultEventKeys] = useState({});

  const handleClose = useCallback(() => setShow(false), []);
  const handleShow = useCallback(() => setShow(true), []);

  const setDirectionDefaultEventKey = useCallback((directionKey, eventKey) => {
    setDefaultEventKeys((prev) => {
      const prevKey = prev[directionKey];
      if (
        Array.isArray(prevKey) &&
        prevKey.length === eventKey.length &&
        prevKey.every((val, idx) => val === eventKey[idx])
      ) {
        return prev;
      }
      return {...prev, [directionKey]: eventKey};
    });
  }, []);

  const handlePointClick = useCallback((e, object) => {
    e.preventScroll = true;
    setDepartureTimeOffCanvas(object);
    setShow(true);
  }, []);

  const contextValue = useMemo(
    () => ({
      show,
      departureTimeOffCanvas,
      handleClose,
      handleShow,
      handlePointClick,
      defaultEventKey,
      setDefaultEventKey,
      defaultEventKeys,
      setDirectionDefaultEventKey,
    }),
    [
      show,
      departureTimeOffCanvas,
      handleClose,
      handleShow,
      handlePointClick,
      defaultEventKey,
      defaultEventKeys,
      setDirectionDefaultEventKey,
    ]
  );

  return (
    <TimeContext.Provider value={contextValue}>
      {children}
    </TimeContext.Provider>
  );
}

DepartureTimeContext.propTypes = {
  children: PropTypes.node,
};

export {DepartureTimeContext};
