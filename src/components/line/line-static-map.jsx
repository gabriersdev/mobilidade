import PropTypes from "prop-types";
import {Link} from "react-router-dom";

import Title from "@/components/ui/title/title.jsx";
import AsyncIframe from "@/components/async-iframe/async-iframe.tsx";
import {buildStaticMapFrameUrl} from "./line-map-utils.js";

export function ExternalLinkIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill={"currentcolor"}>
      <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T760-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z"/>
    </svg>
  );
}

export default function LineStaticMap({staticMapLink, lineNumber}) {
  const staticMapFrameLink = buildStaticMapFrameUrl(staticMapLink);

  if (!staticMapFrameLink) return null;

  return (
    <div>
      <Title type="h3" classX={" pb-2 text-body-secondary"}>Mapa estático</Title>
      <div className={"d-flex flex-column gap-2"}>
        <AsyncIframe
          key={staticMapFrameLink}
          src={staticMapFrameLink}
          title={lineNumber ? `Mapa estático da linha ${lineNumber}` : "Mapa estático da linha"}
          height={400}
          allowFullScreen
          allow="geolocation"
          className={"border-0"}
        />

        <div className={"d-flex"}>
          <Link
            className={"btn btn-primary d-flex gap-1 align-items-center mt-2"}
            style={{textDecoration: 'none'}}
            to={staticMapLink.trim()}
            rel={"noreferrer noopener"}
            target={"_blank"}
          >
            <span>Ver em ecrã total</span>
            <ExternalLinkIcon/>
          </Link>
        </div>
      </div>
    </div>
  );
}

LineStaticMap.propTypes = {
  staticMapLink: PropTypes.string,
  lineNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
