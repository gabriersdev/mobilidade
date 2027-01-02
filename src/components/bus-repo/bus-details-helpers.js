import moment from "moment";

import Utils from "@/lib/classes/Utils.js";

const INCIDENT_ICON_MAP = {
  "Acidente": "bi-exclamation-triangle text-danger",
  "Defeito Mecânico": "bi-wrench text-warning",
  "Vandalismo e depreciação": "bi-slash-circle text-dark",
  "Início da operação": "bi-play-circle text-success",
  "Término da operação": "bi-stop-circle text-danger",
};

const INACTIVE_OPERATION_STATUSES = new Set(["desativado", "substituído"]);

export function getIncidentIcon(type) {
  return INCIDENT_ICON_MAP[type] || "bi-info-circle text-primary";
}

export function buildVehicleTimelineEvents(vehicle) {
  const {status, incidents, maintenances, manufactureYear, operationStartDate, operationEndDate} = vehicle;

  const events = [
    ...(incidents || []).map((inc) => ({...inc, isMaintenance: false})),
    ...(maintenances || []).map((maint) => ({...maint, isMaintenance: true, type: "Manutenção"})),
  ];

  if (operationStartDate) {
    const duration = Utils.diffToHuman(moment(), Utils.safeParseDate(operationStartDate), true);
    events.push({
      id: "init",
      vehicleId: vehicle.id,
      date: operationStartDate,
      description: `Entrada do veículo modelo ${vehicle.modelYear} fabricado em ${manufactureYear} na operação de "${vehicle.operator.name}" ~ ${duration.trim()}.`,
      type: "Início da operação",
      isMaintenance: false,
    });
  } else {
    events.push({
      id: "init-est",
      vehicleId: vehicle.id,
      date: `${manufactureYear}-01-01T00:00:00-03:00`,
      description: `Início estimado da operação do veículo modelo ${vehicle.modelYear} fabricado em ${manufactureYear}.`,
      type: "Início da operação",
      isMaintenance: false,
    });
  }

  if (operationEndDate && INACTIVE_OPERATION_STATUSES.has((status || "").toLowerCase())) {
    const duration = Utils.diffToHuman(
      Utils.safeParseDate(operationEndDate),
      Utils.safeParseDate(operationStartDate),
      true
    ).replace(/(há)|(em)/g, "");

    events.push({
      id: "end",
      vehicleId: vehicle.id,
      date: operationEndDate,
      description: `Saída do veículo do sistema. O carro ficou ${duration.trim()} em operação.`,
      type: "Término da operação",
      isMaintenance: false,
    });
  }

  // O evento de término da operação tem prioridade visual no topo da linha do tempo
  return events.toSorted((a, b) => {
    if (a.id === "end" && b.id !== "end") return -1;
    if (a.id !== "end" && b.id === "end") return 1;
    return new Date(b.date) - new Date(a.date);
  });
}

export const getStatusConfig = (status) => {
  switch (status) {
    case 'Em atividade':
    case 'Ativo':
      return {icon: 'bi-check-circle-fill', color: 'text-success'};
    case 'Em manutenção':
    case 'Manutenção':
      return {icon: 'bi-tools', color: 'text-warning'};
    case 'Desativado':
      return {icon: 'bi-x-circle-fill', color: 'text-danger'};
    case 'Substituído':
      return {icon: 'bi-arrow-left-right', color: 'text-secondary'};
    default:
      return {icon: 'bi-info-circle-fill', color: 'text-secondary'};
  }
};

export const getConservationConfig = (state) => {
  switch (state) {
    case 'Excelente':
      return {icon: 'bi-star-fill', color: 'text-success'};
    case 'Bom':
      return {icon: 'bi-star-fill', color: 'text-primary'};
    case 'Regular':
      return {icon: 'bi-star-fill', color: 'text-warning'};
    case 'Ruim':
      return {icon: 'bi-exclamation-triangle', color: 'text-danger'};
    case 'Precário':
      return {icon: 'bi-exclamation-octagon-fill', color: 'text-dark'};
    default:
      return {icon: 'bi-info-circle', color: 'text-secondary'};
  }
};
