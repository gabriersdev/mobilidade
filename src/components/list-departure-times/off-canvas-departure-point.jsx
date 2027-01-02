import PropTypes from "prop-types";
import {Badge} from "react-bootstrap";

import LiveBanner from "@/components/banners/live-banner.jsx";
import MapLocationEmbed from "@/components/ui/map-location-embed/map-location-embed.jsx";
import {GOOGLE_MAPS_CONFIG} from "@/resources/constants.js";

function OffCanvasDeparturePoint({dataFirstPointByDirection}) {
  if (!dataFirstPointByDirection) return null;

  const locationQuery = `${dataFirstPointByDirection.point_name || ""} ${dataFirstPointByDirection.address || ""}`;

  return (
    <section>
      <div className="mt-3">
        <h4 className="fs-6 fw-bold my-2 p-0">De onde saí o ônibus?</h4>

        <div className="mb-2 mt-3 d-flex align-items-center gap-1">
          <Badge className="rounded-pill"><i className="bi bi-geo-alt-fill small" aria-hidden="true"></i></Badge>
          <p className="mb-0">{dataFirstPointByDirection.address || ""}</p>
        </div>

        <div>
          <MapLocationEmbed
            title="Localização do ponto inicial no Google Maps"
            embedQuery={`${locationQuery}${GOOGLE_MAPS_CONFIG.DEFAULT_CITY_SUFFIX}`}
            externalHref={`${GOOGLE_MAPS_CONFIG.SEARCH_BASE_URL}${locationQuery}`}
            showCautionAlert
          />
        </div>
      </div>
      <div className="mt-3">
        <LiveBanner/>
      </div>
    </section>
  );
}

OffCanvasDeparturePoint.propTypes = {
  dataFirstPointByDirection: PropTypes.object,
};

export default OffCanvasDeparturePoint;
