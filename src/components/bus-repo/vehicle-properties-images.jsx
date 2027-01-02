import {Image} from "react-bootstrap";

import {vehiclePropertiesImagesSRC} from "@/resources/resources.js";

function resolveManufacturerLogo(term) {
  if (!term) return null;
  const sanitized = term.toLowerCase().trim().replace(/\s/g, "-");
  return vehiclePropertiesImagesSRC[sanitized] || null;
}

export default function VehiclePropertiesImages({vehicle}) {
  if (!vehicle) return null;

  const chassisManufacturer = vehicle?.chassis?.manufacturer || "";
  const bodyworkManufacturer = vehicle?.bodywork?.manufacturer || "";
  const chassisLogo = resolveManufacturerLogo(chassisManufacturer);
  const bodyworkLogo = resolveManufacturerLogo(bodyworkManufacturer);

  return (
    <div className="d-flex flex-wrap gap-3 align-items-center">
      <div className="d-flex gap-1 flex-column">
        {chassisLogo ? (
          <Image
            src={chassisLogo}
            width={150}
            height={50}
            loading="lazy"
            alt={`Logo da ${chassisManufacturer}`}
            className="w-full object-fit-contain object-center bg-white rounded-1 p-1"
          />
        ) : chassisManufacturer}

        <span className="bg-warning py-1 w-25 rounded-pill"></span>
      </div>

      <div className="d-flex gap-0 flex-column">
        {bodyworkLogo ? (
          <Image
            src={bodyworkLogo}
            width={150}
            height={50}
            loading="lazy"
            alt={`Logo da ${bodyworkManufacturer}`}
            className="w-full object-fit-contain object-center bg-white rounded-1 p-1 mb-1"
          />
        ) : bodyworkManufacturer}

        <span className="bg-danger py-1 w-25 rounded-pill"></span>
      </div>
    </div>
  );
}
