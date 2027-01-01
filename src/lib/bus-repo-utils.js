import moment from "moment";

import {VehicleStatus} from "@/resources/bus-repo-types.ts";
import {dateConfigs} from "@/resources/resources.js";

moment.locale(dateConfigs.lang);

function matchesVehicleText(vehicle, query) {
  const searchableFields = [
    vehicle.licensePlate,
    vehicle.fleetNumber,
    vehicle.company?.name,
    vehicle.status,
    vehicle.conservationState,
    vehicle.chassis?.manufacturer,
    vehicle.chassis?.model,
    vehicle.bodywork?.manufacturer,
    vehicle.bodywork?.model,
  ];
  return searchableFields.some((field) => field?.toLowerCase().includes(query));
}

function matchesSearchQuery(vehicle, rawQuery) {
  if (!rawQuery) return true;

  let query = rawQuery.toLowerCase();
  const yearMatch = query.match(/ano:\s*(\d{4})/);
  const chassisMatch = query.match(/chassi:\s*([a-zA-Z0-9-.]+)/i);

  const flagYear = yearMatch ? parseInt(yearMatch[1], 10) : null;
  const flagChassis = chassisMatch ? chassisMatch[1].toLowerCase() : null;

  if (yearMatch) query = query.replace(yearMatch[0], "").trim();
  if (chassisMatch) query = query.replace(chassisMatch[0], "").trim();

  if (flagYear && Number(vehicle.manufactureYear) !== flagYear && Number(vehicle.modelYear) !== flagYear) {
    return false;
  }

  if (flagChassis && !vehicle.chassis?.model?.toLowerCase().includes(flagChassis)) {
    return false;
  }

  if (query.length === 0) return true;
  return matchesVehicleText(vehicle, query);
}

export function filterAndSortVehicles(vehicles, filters) {
  const filtered = vehicles.filter((vehicle) => {
    if (!matchesSearchQuery(vehicle, filters.searchQuery)) return false;
    if (filters.status && vehicle.status !== filters.status) return false;
    if (filters.conservationState && vehicle.conservationState !== filters.conservationState) return false;
    if (filters.hasAc && !vehicle.hasAc) return false;
    if (filters.hasWifi && !vehicle.hasWifi) return false;
    if (filters.hasAirSuspension && !vehicle.hasAirSuspension) return false;
    return true;
  });

  if (!filters.sortBy) return filtered;

  return filtered.toSorted((a, b) => {
    if (filters.sortBy === "age_asc") return (a.modelYear || 0) - (b.modelYear || 0);
    if (filters.sortBy === "age_desc") return (b.modelYear || 0) - (a.modelYear || 0);
    return 0;
  });
}

export default function generateVehicleDescription(vehicle) {
  if (!vehicle) return "";

  const parts = [];

  const bodywork = vehicle.bodywork ? `${vehicle.bodywork.manufacturer} ${vehicle.bodywork.model}` : "";
  const chassis = vehicle.chassis ? `${vehicle.chassis.manufacturer} ${vehicle.chassis.model}` : "";

  if (bodywork && chassis) {
    let intro = `Veículo modelo ${bodywork} montado sobre chassi ${chassis}`;
    if (vehicle.generationBatch && vehicle.generationBatch.name) intro += `, pertencente ao lote "${vehicle.generationBatch.name}"`;
    else if (vehicle.modelYear) intro += `, ano modelo ${vehicle.modelYear}`;
    intro += ".";
    parts.push(intro);
  }

  if (vehicle.capacitySeated !== undefined && vehicle.capacityStanding !== undefined) {
    const totalCapacity = vehicle.capacitySeated + vehicle.capacityStanding;
    parts.push(`Possui capacidade total para ${totalCapacity} passageiros, sendo ${vehicle.capacitySeated} sentados e ${vehicle.capacityStanding} em pé.`);
  }

  if (vehicle.operationStartDate) {
    const start = moment(vehicle.operationStartDate);
    const end = vehicle.operationEndDate ? moment(vehicle.operationEndDate) : moment();

    const diffYears = Math.abs(start.diff(end, "years"));
    const diffMonths = Math.abs(start.diff(end, "months"));
    const diffDays = Math.abs(start.diff(end, "days"));

    let timeString;
    if (diffYears > 0) timeString = `${diffYears} ${diffYears > 1 ? "anos" : "ano"}`;
    else if (diffMonths > 0) timeString = `${diffMonths} ${diffMonths > 1 ? "meses" : "mês"}`;
    else timeString = `${diffDays} ${diffDays > 1 ? "dias" : "dia"}`;

    const isActive = ![
      VehicleStatus.DEACTIVATED.toLowerCase(),
      "desativado",
    ].includes((vehicle.status || "").toLowerCase());

    if (isActive) parts.push(`Atualmente em operação, o veículo está em atividade há ${timeString}.`);
    else parts.push(`O veículo operou por ${timeString} antes de ser retirado de operação.`);
  }

  return parts.join(" ");
}
