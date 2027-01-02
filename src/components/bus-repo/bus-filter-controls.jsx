import PropTypes from "prop-types";
import {Col} from "react-bootstrap";

import FilterItem from "@/components/line/filter-item.jsx";
import {
  BOOLEAN_OPTIONS,
  CONSERVATION_STATE_OPTIONS,
  getBooleanLabel,
  getBooleanStringValue,
  getOptionLabel,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from "./bus-filters-options.js";

function BusFilterControls({filters, onFilterChange}) {
  return (
    <Col xs={12} className="d-none d-md-flex align-items-center gap-2 flex-wrap mt-5">
      <FilterItem
        label="Status"
        value={getOptionLabel(STATUS_OPTIONS, filters.status || "", "Todos os Status")}
        options={STATUS_OPTIONS}
        activeValue={filters.status || ""}
        onSelect={(value) => onFilterChange("status", value)}
      />

      <FilterItem
        label="Estado de Conservação"
        value={getOptionLabel(CONSERVATION_STATE_OPTIONS, filters.conservationState || "", "Todos os Estados")}
        options={CONSERVATION_STATE_OPTIONS}
        activeValue={filters.conservationState || ""}
        onSelect={(value) => onFilterChange("conservationState", value)}
      />

      <FilterItem
        label="Ordenação"
        value={getOptionLabel(SORT_OPTIONS, filters.sortBy || "", "Padrão")}
        options={SORT_OPTIONS}
        activeValue={filters.sortBy || ""}
        onSelect={(value) => onFilterChange("sortBy", value)}
      />

      <FilterItem
        label="Ar Condicionado"
        value={getBooleanLabel(filters.hasAc)}
        options={BOOLEAN_OPTIONS}
        activeValue={getBooleanStringValue(filters.hasAc)}
        onSelect={(value) => onFilterChange("hasAc", value)}
      />

      <FilterItem
        label="Wi-Fi"
        value={getBooleanLabel(filters.hasWifi)}
        options={BOOLEAN_OPTIONS}
        activeValue={getBooleanStringValue(filters.hasWifi)}
        onSelect={(value) => onFilterChange("hasWifi", value)}
      />

      <FilterItem
        label="Suspensão a Ar"
        value={getBooleanLabel(filters.hasAirSuspension)}
        options={BOOLEAN_OPTIONS}
        activeValue={getBooleanStringValue(filters.hasAirSuspension)}
        onSelect={(value) => onFilterChange("hasAirSuspension", value)}
      />
    </Col>
  );
}

BusFilterControls.propTypes = {
  filters: PropTypes.object.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};

export default BusFilterControls;
