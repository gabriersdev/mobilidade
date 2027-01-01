import PropTypes from "prop-types";
import moment from "moment";

import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import ExternalLinkIcon from "@/components/ui/external-link/external-link-icon.jsx";
import Utils from "@/lib/classes/Utils.js";

function LiveNextDeparture({times, lineId}) {
  if (!times.length) {
    return (
      <ExternalLink to={`/lines/${lineId ?? ""}`} className="text-primary">
        <span>Consulte o quadro de horários</span>
        <ExternalLinkIcon size={13} fill="#2FA4E7" style={{marginLeft: "0.125rem"}}/>
      </ExternalLink>
    );
  }

  return (
    <span className="m-0 text-muted d-flex align-items-center flex-wrap gap-1">
      {times.map((q, j, self) => {
        const diffHuman = Utils.diffToHuman(q?.["expected_arrival_time"]);
        return (
          <i className="fst-normal" key={j}>
            {j === self.length - 1 && j !== 0 && "e "}
            {diffHuman.match(/\w*\s\d{2}\s\w*/) ? (
              <>{diffHuman} {" - às "}</>
            ) : "às "}
            {Utils.renderText(moment(q?.["expected_arrival_time"])?.format("HH:mm"))}
            {j === self.length - 1 && "."}
            {j !== self.length - 1 && j === 0 && self.length - 1 !== 0 && ","}
          </i>
        );
      })}
    </span>
  );
}

LiveNextDeparture.propTypes = {
  times: PropTypes.array.isRequired,
  lineId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default LiveNextDeparture;
