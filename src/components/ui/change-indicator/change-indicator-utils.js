const CHANGE_ICON_BY_STATUS = {
  increased: {
    iconClass: "bi bi-arrow-up text-success",
    status: "increased",
  },
  decreased: {
    iconClass: "bi bi-arrow-down text-danger",
    status: "decreased",
  },
  modified: {
    iconClass: "bi bi-arrow-left-right text-warning",
    status: "modified",
  },
  unchanged: {
    iconClass: "bi bi-dash text-primary",
    status: "unchanged",
  },
};

function formatIsoDateToBr(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.slice(0, 10));
  if (!match) return null;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function mapChangesByDirection(payload) {
  const directions = payload?.directions;
  if (!Array.isArray(directions)) return {};

  return directions.reduce((accumulator, item) => {
    if (item && item.direction !== undefined && item.direction !== null) {
      accumulator[Number(item.direction)] = item;
    }
    return accumulator;
  }, {});
}

function formatDepartureTimesTooltip(change) {
  const status = change?.status || "unchanged";
  const currentCount = Number(change?.currentCount ?? 0);
  const previousCount = Number(change?.previousCount ?? 0);
  const delta = Number(change?.delta ?? 0);
  const absDelta = Math.abs(delta);
  const addedCount = Number(change?.addedCount ?? 0);
  const removedCount = Number(change?.removedCount ?? 0);

  if (status === "increased" && delta > 0) {
    const unit = delta === 1 ? "horário de partida" : "horários de partida";
    return `Aumento de ${delta.toLocaleString()} ${unit} em relação ao quadro anterior (de ${previousCount.toLocaleString()} para ${currentCount.toLocaleString()}).`;
  }

  if (status === "decreased" && delta < 0) {
    const unit = absDelta === 1 ? "horário de partida" : "horários de partida";
    return `Redução de ${absDelta.toLocaleString()} ${unit} em relação ao quadro anterior (de ${previousCount.toLocaleString()} para ${currentCount.toLocaleString()}).`;
  }

  if (status === "modified") {
    const totalUnit = currentCount === 1 ? "partida" : "partidas";
    if (addedCount > 0 || removedCount > 0) {
      const addedUnit = addedCount === 1 ? "adicionada" : "adicionadas";
      const removedUnit = removedCount === 1 ? "removida" : "removidas";
      return `Houve alteração no quadro de horários mantendo o total de ${currentCount.toLocaleString()} ${totalUnit} (${addedCount.toLocaleString()} ${addedUnit} e ${removedCount.toLocaleString()} ${removedUnit}).`;
    }
    return `Houve alteração no quadro de horários mantendo o total de ${currentCount.toLocaleString()} ${totalUnit}.`;
  }

  return "Não houve alteração no quadro de horários";
}

function formatDeparturePointsTooltip(change) {
  const status = change?.status || "unchanged";
  const currentCount = Number(change?.currentCount ?? 0);
  const previousCount = Number(change?.previousCount ?? 0);
  const delta = Number(change?.delta ?? 0);
  const absDelta = Math.abs(delta);
  const formattedDate = formatIsoDateToBr(change?.lastModifiedDate);
  const dateSuffix = formattedDate ? ` em ${formattedDate}` : "";

  if (status === "increased" && delta > 0) {
    const unit = delta === 1 ? "ponto de parada" : "pontos de parada";
    return `Aumento de ${delta.toLocaleString()} ${unit}${dateSuffix} (de ${previousCount.toLocaleString()} para ${currentCount.toLocaleString()}).`;
  }

  if (status === "decreased" && delta < 0) {
    const unit = absDelta === 1 ? "ponto de parada" : "pontos de parada";
    return `Redução de ${absDelta.toLocaleString()} ${unit}${dateSuffix} (de ${previousCount.toLocaleString()} para ${currentCount.toLocaleString()}).`;
  }

  if (status === "modified") {
    const unit = currentCount === 1 ? "ponto" : "pontos";
    return `Houve alteração nos pontos de paradas${dateSuffix} mantendo o total de ${currentCount.toLocaleString()} ${unit}.`;
  }

  if (change?.hasPreviousData && change?.isWithinWindow === false && change?.windowDays) {
    return `Não houve alteração nos pontos de paradas nos últimos ${change.windowDays} dias`;
  }

  return "Não houve alteração nos pontos de paradas";
}

function resolveChangeIndicatorMeta(kind, change) {
  const rawStatus = change?.status;
  const visual = CHANGE_ICON_BY_STATUS[rawStatus] || CHANGE_ICON_BY_STATUS.unchanged;
  const message =
    kind === "departure-points"
      ? formatDeparturePointsTooltip(change)
      : formatDepartureTimesTooltip(change);

  return {
    status: visual.status,
    iconClass: visual.iconClass,
    message,
  };
}

export {
  CHANGE_ICON_BY_STATUS,
  formatIsoDateToBr,
  mapChangesByDirection,
  resolveChangeIndicatorMeta,
};
