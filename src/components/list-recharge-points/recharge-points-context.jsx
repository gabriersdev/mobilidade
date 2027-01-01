import {useCallback, useMemo, useState} from "react";
import PropTypes from "prop-types";

import {EXTERNAL_LINK_REL, EXTERNAL_LINK_TARGET} from "@/resources/constants.js";
import {RechargeContext} from "./recharge-points-context-obj.js";

function RechargePointsContext({children}) {
  const [show, setShow] = useState(false);
  const [rechargePointOffCanvas, setRechargePointOffCanvas] = useState({});

  const handleClose = useCallback(() => setShow(false), []);

  const handlePointClick = useCallback((e, pointData) => {
    e.stopPropagation();
    e.preventScroll = true;

    if (!pointData?.["link_google_maps"]?.includes("maps")) {
      window.open(pointData?.["link_google_maps"], EXTERNAL_LINK_TARGET, EXTERNAL_LINK_REL);
      return;
    }

    setRechargePointOffCanvas({
      ...pointData,
      link: pointData?.["link_google_maps"],
    });
    setShow(true);
  }, []);

  const contextValue = useMemo(
    () => ({show, handleClose, rechargePointOffCanvas, handlePointClick}),
    [show, handleClose, rechargePointOffCanvas, handlePointClick]
  );

  return (
    <RechargeContext.Provider value={contextValue}>
      {children}
    </RechargeContext.Provider>
  );
}

RechargePointsContext.propTypes = {
  children: PropTypes.node.isRequired,
};

export {RechargePointsContext};
