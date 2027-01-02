import PropTypes from "prop-types";
import {OverlayTrigger, Tooltip} from "react-bootstrap";

import defaultLegendItems from "@/resources/default-legend-items.jsx";

import LegendItem from "./legend-item.jsx";

const Legend = ({items, marginTop, type}) => {
  
  if (type !== "history" && type !== "offcanvas") {
    if (Array.isArray(items)) items = [
      ...items,
      ...defaultLegendItems
    ]
  }
  
  return (
    (items.length > 0) && (
      <div className={`d-flex flex-wrap align-items-start flex-column gap-2 ${marginTop || 'mt-3'}`}>
        <span className={"mb-1 text-body-tertiary text-small"}>Legenda</span>
        {items.map((item, index) => (
          <OverlayTrigger key={index} overlay={
            <Tooltip>
              {item?.["label"]}
            </Tooltip>
          }>
            <LegendItem
              key={index}
              i={index}
              item={item}
              className={"mb-1 text-body-tertiary fs-6"}
            />
          </OverlayTrigger>
        ))}
      </div>
    )
  )
};

Legend.propTypes = {
  items: PropTypes.array.isRequired,
  marginTop: PropTypes.string,
  type: PropTypes.oneOf(["history", "current", "offcanvas"]),
}

export default Legend;
