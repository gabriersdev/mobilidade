import PropTypes from "prop-types";
import VehicleBadge from "@/components/bus-repo/vehicle-badge.jsx";

function CompanyVehiclesSection({vehicles}) {
  if (!vehicles || vehicles.length === 0) {
    return null;
  }

  return (
    <div className="d-flex flex-column gap-1">
      <span className="text-body-tertiary">Veículos</span>
      <div className="d-flex flex-wrap gap-2">
        {vehicles.map((vehicle) => (
          <VehicleBadge key={vehicle.id} vehicle={vehicle}/>
        ))}
      </div>
    </div>
  );
}

CompanyVehiclesSection.propTypes = {
  vehicles: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    })
  ),
};

export default CompanyVehiclesSection;
