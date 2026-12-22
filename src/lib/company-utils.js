const COMPANY_LOGOS = {
  VINSCOL: "/images/companies/vinscol.svg",
  DER_MG: "/images/companies/der-mg.png",
  DEFAULT: "/images/companies/mobilidade.png",
};

function resolveCompanyLogo(companyOrId) {
  const isObject = companyOrId !== null && typeof companyOrId === "object";
  const rawId = isObject ? companyOrId.company_id ?? companyOrId.id : companyOrId;
  const companyId = Number(rawId);
  const companyName = isObject
    ? String(companyOrId.company_name ?? companyOrId.name ?? "").toLowerCase().trim()
    : "";
  
  if (companyId === 3 || companyName.includes("vinscol")) {
    return COMPANY_LOGOS.VINSCOL;
  }
  
  if (companyId === 4 || companyName.includes("transporte coletivo metropolitano")) {
    return COMPANY_LOGOS.DER_MG;
  }
  
  if (
    companyId === 5 ||
    companyName.includes("tcs") ||
    companyName.includes("transporte coletivo suplementar")
  ) {
    return COMPANY_LOGOS.DEFAULT;
  }
  
  return COMPANY_LOGOS.DEFAULT;
}

function normalizeCompanyField(value) {
  if (value === null || value === undefined) {
    return null;
  }
  
  const trimmed = String(value).trim();
  if (!trimmed || trimmed === "-") {
    return null;
  }
  
  return trimmed;
}

function parseReportContact(value) {
  const normalized = normalizeCompanyField(value);
  if (!normalized) {
    return {isUrl: false, href: null, label: null};
  }
  
  try {
    const parsedUrl = new URL(normalized);
    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      return {
        isUrl: true,
        href: parsedUrl.href,
        label: parsedUrl.hostname.replace(/^www\./i, ""),
      };
    }
  } catch {
    // Valor não é URL; mantém exibição como texto simples.
  }
  
  return {isUrl: false, href: null, label: normalized};
}

function formatCompanySubtitle(company) {
  const totalLines = Number(company?.count_lines_actives || 0);
  const totalVehicles = Number(company?.count_vehicles || 0);
  
  if (totalLines === 0) {
    return "Sem linhas ativas";
  }
  
  const linesLabel = `${totalLines} ${totalLines === 1 ? "linha" : "linhas"}`;
  if (totalVehicles > 0) {
    const vehiclesLabel = `${totalVehicles} ${totalVehicles === 1 ? "veículo" : "veículos"}`;
    return `${linesLabel} e ${vehiclesLabel}`;
  }
  
  return linesLabel;
}

function formatCompanyOperationalSummary(company) {
  const totalLines = Number(company?.count_lines_actives || 0);
  const suspendedLines = Number(company?.count_lines_suspended || 0);
  const activeLines = Math.max(0, totalLines - suspendedLines);
  const totalVehicles = Number(company?.count_vehicles || 0);
  
  if (totalLines === 0) {
    return "Nenhuma linha ativa no momento.";
  }
  
  const linesText = suspendedLines > 0
    // ? `${totalLines} ${totalLines === 1 ? "linha" : "linhas"} (${activeLines} ${activeLines === 1 ? "ativa" : "ativas"} e ${suspendedLines} ${suspendedLines === 1 ? "suspensa" : "suspensas"})`
    ? `${totalLines} ${totalLines === 1 ? "linha ativa ou suspensa operada pela compania" : "linhas ativas ou suspensas operadas pela compania"}`
    : `${totalLines} ${totalLines === 1 ? "linha operada" : "linhas operadas"} pela companhia`;
  
  if (totalVehicles > 0) {
    // const vehiclesText = `${totalVehicles} ${totalVehicles === 1 ? "veículo ativo" : "veículos ativos"}`;
    const vehiclesText = `${totalVehicles} ${totalVehicles === 1 ? "veículo" : "veículos"}`;
    return `${linesText} e ${vehiclesText}.`;
  }
  
  return `${linesText}.`;
}

export {
  COMPANY_LOGOS,
  resolveCompanyLogo,
  normalizeCompanyField,
  parseReportContact,
  formatCompanySubtitle,
  formatCompanyOperationalSummary,
};
