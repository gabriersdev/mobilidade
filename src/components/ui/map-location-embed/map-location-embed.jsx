import PropTypes from "prop-types";

import Alert from "@/components/ui/alert/alert.jsx";
import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import ExternalLinkIcon from "@/components/ui/external-link/external-link-icon.jsx";
import {GOOGLE_MAPS_CONFIG} from "@/resources/constants.js";

function MapLocationEmbed({
  embedQuery,
  externalHref,
  title = "Mapa de localização",
  showCautionAlert = false,
  linkClassName = "link-opacity-100 d-flex gap-1 align-items-center mt-1",
}) {
  const embedSrc = `${GOOGLE_MAPS_CONFIG.EMBED_BASE_URL}?key=${GOOGLE_MAPS_CONFIG.API_KEY}&q=${embedQuery}`;

  return (
    <>
      <iframe
        title={title}
        width="100%"
        height="450"
        style={{border: 0}}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        src={embedSrc}
      />

      {showCautionAlert && (
        <Alert variant="warning" className="mt-2">
          <span>
            A localização do Maps pode não corresponder <b className="fw-bold">exatamente</b> ao endereço do ponto de parada. Use com cautela.
          </span>
        </Alert>
      )}

      <ExternalLink
        className={linkClassName}
        style={{textDecoration: "none"}}
        href={externalHref}
      >
        <span>Abrir no Maps</span>
        <ExternalLinkIcon size={16} fill="#7BBEFE"/>
      </ExternalLink>
    </>
  );
}

MapLocationEmbed.propTypes = {
  embedQuery: PropTypes.string.isRequired,
  externalHref: PropTypes.string,
  title: PropTypes.string,
  showCautionAlert: PropTypes.bool,
  linkClassName: PropTypes.string,
};

export default MapLocationEmbed;
