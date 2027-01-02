import {useContext} from "react";
import {Button} from "react-bootstrap";
import Offcanvas from "react-bootstrap/Offcanvas";
import {Link} from "react-router-dom";

import MapLocationEmbed from "@/components/ui/map-location-embed/map-location-embed.jsx";
import Utils from "@/lib/classes/Utils.js";
import {GOOGLE_MAPS_CONFIG} from "@/resources/constants.js";
import {DPContext} from "./departure-points-context-obj.js";

function OffCanvasDeparturePoints() {
  const {show, pointDataOffcanvas, handleClose} = useContext(DPContext);
  const safeAddress = Utils.convertToSafeText(pointDataOffcanvas.address);

  return (
    <Offcanvas show={show} onHide={handleClose} placement="start">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title className="fs-6 text-muted m-0 p-0">Ponto de parada</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="d-flex flex-column gap-3">
        <h3 className="fs-3 m-0 p-0">
          {Utils.renderText(pointDataOffcanvas.point_name ? `${pointDataOffcanvas.point_name} - ${pointDataOffcanvas.address}` : pointDataOffcanvas.address)}
        </h3>

        <section>
          <MapLocationEmbed
            title="Localização do ponto de parada no Google Maps"
            embedQuery={`${safeAddress}${GOOGLE_MAPS_CONFIG.DEFAULT_CITY_SUFFIX}`}
            externalHref={`${GOOGLE_MAPS_CONFIG.SEARCH_BASE_URL}${safeAddress}`}
            showCautionAlert
          />
        </section>

        <p className="text-muted">
          Este é o ponto de parada
          n.º {pointDataOffcanvas?.["point_order"] + 1} de {pointDataOffcanvas?.["points_length"]} do sentido
        </p>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Button variant="primary" as={Link} to={"/guide?ei=" + (pointDataOffcanvas?.["departure_point_id"] ?? -1)} className="d-flex align-items-center gap-2 flex-wrap">
            Linhas que param nesse ponto
            <i className="bi bi-shop-window" aria-hidden="true"></i>
          </Button>

          <Button variant="primary" as={Link} to={"/live?ei=" + (pointDataOffcanvas?.["departure_point_id"] ?? -1)} className="d-flex align-items-center gap-2 flex-wrap">
            Acompanhar aproximação de ônibus
            <i className="bi bi-shop-window" aria-hidden="true"></i>
          </Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}

export default OffCanvasDeparturePoints;
