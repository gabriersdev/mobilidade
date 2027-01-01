import {useContext} from "react";
import Offcanvas from "react-bootstrap/Offcanvas";

import MapLocationEmbed from "@/components/ui/map-location-embed/map-location-embed.jsx";
import Utils from "@/lib/classes/Utils.js";
import {RechargeContext} from "./recharge-points-context-obj.js";

function OffCanvasRechargePoints() {
  const {show, handleClose, rechargePointOffCanvas} = useContext(RechargeContext);

  return (
    <Offcanvas show={show} onHide={handleClose} placement="start">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title className="fs-6 text-muted m-0 p-0">Ponto de recarga</Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column gap-3">
        <h3 className="fs-3 m-0 p-0">
          {rechargePointOffCanvas.point_name}
        </h3>

        <section>
          <div className="d-flex flex-column gap-2 mb-3">
            <p className="m-0 p-0 text-balance">{rechargePointOffCanvas.address}</p>
            <p className="m-0 p-0 text-balance">{rechargePointOffCanvas.observations || "Não há observações sobre este ponto de recarga."}</p>
          </div>
          <MapLocationEmbed
            title="Localização do ponto de recarga no Google Maps"
            embedQuery={Utils.convertToSafeText(rechargePointOffCanvas.address)}
            externalHref={rechargePointOffCanvas.link}
            linkClassName="link-opacity-100 d-flex gap-1 align-items-center mt-2"
          />
        </section>
      </Offcanvas.Body>
    </Offcanvas>
  );
}

export default OffCanvasRechargePoints;
