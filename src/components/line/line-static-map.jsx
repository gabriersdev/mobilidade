import PropTypes from "prop-types";

import AsyncIframe from "@/components/async-iframe/async-iframe.tsx";
import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import ExternalLinkIcon from "@/components/ui/external-link/external-link-icon.jsx";
import Title from "@/components/ui/title/title.jsx";
import {buildStaticMapFrameUrl} from "./line-map-utils.js";

export {ExternalLinkIcon};

export default function LineStaticMap({staticMapLink, lineNumber}) {
  const staticMapFrameLink = buildStaticMapFrameUrl(staticMapLink);

  if (!staticMapFrameLink) return null;

  return (
    <div>
      <Title type="h3" classX=" pb-2 text-body-secondary">Mapa estático</Title>
      <div className="d-flex flex-column gap-2">
        <AsyncIframe
          key={staticMapFrameLink}
          src={staticMapFrameLink}
          title={lineNumber ? `Mapa estático da linha ${lineNumber}` : "Mapa estático da linha"}
          height={400}
          allowFullScreen
          allow="geolocation"
          className="border-0"
        />

        <div className="d-flex">
          <ExternalLink
            className="btn btn-primary d-flex gap-1 align-items-center mt-2"
            style={{textDecoration: "none"}}
            to={staticMapLink.trim()}
          >
            <span>Ver em ecrã total</span>
            <ExternalLinkIcon/>
          </ExternalLink>
        </div>
      </div>
    </div>
  );
}

LineStaticMap.propTypes = {
  staticMapLink: PropTypes.string,
  lineNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
