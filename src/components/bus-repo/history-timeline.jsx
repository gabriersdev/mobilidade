import {useMemo} from "react";

import Title from "@/components/ui/title/title.jsx";
import Utils from "@/lib/classes/Utils.js";
import {buildVehicleTimelineEvents, getIncidentIcon} from "./bus-details-helpers.js";

export default function HistoryTimeline({vehicle}) {
  const timelineEvents = useMemo(() => buildVehicleTimelineEvents(vehicle), [vehicle]);

  return (
    <section id="historico">
      <Title type="h2" title="Histórico do Veículo" classX="text-body-secondary mb-4"/>
      {timelineEvents.length === 0 ? (
        <p className="text-body">Nenhum evento registrado no histórico deste veículo.</p>
      ) : (
        <div className="position-relative ms-3 pb-2">
          {timelineEvents.map((event, index) => (
            <div key={event.id || index} className="position-relative pb-4 ps-4">
              {index !== timelineEvents.length - 1 && (
                <div
                  className="position-absolute bg-primary-subtle"
                  style={{width: "2px", left: "-1px", top: "15px", height: "100%", zIndex: 0}}
                />
              )}
              <div
                className="position-absolute bg-white border border-2 border-primary-subtle rounded-circle d-flex justify-content-center align-items-center"
                style={{width: "30px", height: "30px", left: "-15px", top: "0", zIndex: 1}}
              >
                <i className={`bi ${event.isMaintenance ? "bi-tools text-success" : getIncidentIcon(event.type)} fs-6`} aria-hidden="true"></i>
              </div>
              <div className="bg-body-tertiary p-3 rounded">
                <h6 className="fw-bold mb-1">{Utils.renderText(event.type)}</h6>
                <span className="text-muted d-block mb-2">
                  <i className="bi bi-calendar me-1" aria-hidden="true"></i>
                  {Utils.renderText(Utils.diffToHuman(Utils.safeParseDate(event.date)))}
                </span>
                <p className="mb-0 text-body">{Utils.renderText(event.description)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
