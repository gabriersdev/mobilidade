const COMPANY_LOGOS = {
  VINSCOL: "/images/companies/vinscol.svg",
  DER_MG: "/images/companies/der-mg.png",
  TCS: "/images/companies/TCS.png",
  DEFAULT: "/images/companies/mobilidade.png",
};

const COMPANY_LOGO_PROFILES = [
  {
    id: 3,
    namePatterns: ["vinscol"],
    src: COMPANY_LOGOS.VINSCOL,
    width: 40,
    height: 20,
    roundedClass: "rounded-0",
  },
  {
    id: 4,
    namePatterns: [
      "transporte coletivo metropolitano",
      "secretaria de estado de infraestrutura, mobilidade e parcerias",
    ],
    src: COMPANY_LOGOS.DER_MG,
    width: 40,
    height: 20,
    roundedClass: "rounded-0",
  },
  {
    id: 5,
    namePatterns: [
      "tcs",
      "transporte coletivo suplementar",
    ],
    src: COMPANY_LOGOS.TCS,
    width: 40,
    height: 15,
    roundedClass: "rounded-0",
  },
];

const DEFAULT_COMPANY_LOGO_CONFIG = {
  src: COMPANY_LOGOS.DEFAULT,
  width: 20,
  height: 20,
  roundedClass: "rounded-1",
};

function resolveCompanyLogoConfig(companyOrId) {
  const isObject = companyOrId !== null && typeof companyOrId === "object";
  const rawId = isObject ? companyOrId.company_id ?? companyOrId.id : companyOrId;
  const hasValidId = rawId !== null && rawId !== undefined && rawId !== "";
  const companyId = hasValidId ? Number(rawId) : Number.NaN;
  const companyName = isObject
    ? String(companyOrId.company_name ?? companyOrId.name ?? "").toLowerCase().trim()
    : "";

  const matchedProfile =
    COMPANY_LOGO_PROFILES.find((profile) => companyId === profile.id) ||
    COMPANY_LOGO_PROFILES.find((profile) =>
      profile.namePatterns.some((pattern) => companyName.includes(pattern))
    );

  if (matchedProfile) {
    return {
      src: matchedProfile.src,
      width: matchedProfile.width,
      height: matchedProfile.height,
      roundedClass: matchedProfile.roundedClass,
    };
  }

  return {...DEFAULT_COMPANY_LOGO_CONFIG};
}

function resolveCompanyLogo(companyOrId) {
  return resolveCompanyLogoConfig(companyOrId).src;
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

function getCompanyLineCounts(company) {
  const totalLines = Number(company?.count_lines_actives || 0);
  const suspendedLines = Math.min(totalLines, Number(company?.count_lines_suspended || 0));
  const activeLines = Math.max(0, totalLines - suspendedLines);
  const totalVehicles = Number(company?.count_vehicles || 0);

  return {totalLines, activeLines, suspendedLines, totalVehicles};
}

function formatCompanySubtitle(company) {
  const {totalLines, activeLines, suspendedLines, totalVehicles} = getCompanyLineCounts(company);

  if (totalLines === 0) {
    return "Sem linhas ativas";
  }

  const vehiclesLabel = totalVehicles > 0
    ? `${totalVehicles} ${totalVehicles === 1 ? "veículo" : "veículos"}`
    : null;

  if (activeLines === 0) {
    const suspendedLabel = `${suspendedLines} ${suspendedLines === 1 ? "linha suspensa" : "linhas suspensas"}`;
    return vehiclesLabel ? `${suspendedLabel} e ${vehiclesLabel}` : suspendedLabel;
  }

  if (suspendedLines > 0) {
    const activeLabel = `${activeLines} ${activeLines === 1 ? "linha ativa" : "linhas ativas"}`;
    const suspendedLabel = `${suspendedLines} ${suspendedLines === 1 ? "suspensa" : "suspensas"}`;
    return vehiclesLabel
      ? `${activeLabel}, ${suspendedLabel} e ${vehiclesLabel}`
      : `${activeLabel} e ${suspendedLabel}`;
  }

  const linesLabel = `${activeLines} ${activeLines === 1 ? "linha" : "linhas"}`;
  return vehiclesLabel ? `${linesLabel} e ${vehiclesLabel}` : linesLabel;
}

function formatCompanyOperationalSummary(company) {
  const {totalLines, activeLines, suspendedLines, totalVehicles} = getCompanyLineCounts(company);

  if (totalLines === 0) {
    return "Nenhuma linha ativa no momento.";
  }

  const vehiclesText = totalVehicles > 0
    ? `${totalVehicles} ${totalVehicles === 1 ? "veículo" : "veículos"}`
    : null;

  if (activeLines === 0) {
    const suspendedLabel = `${suspendedLines} ${suspendedLines === 1 ? "linha suspensa" : "linhas suspensas"}`;
    if (vehiclesText) {
      return `${suspendedLabel} e ${vehiclesText} vinculados à companhia.`;
    }
    return `${suspendedLabel} ${suspendedLines === 1 ? "vinculada" : "vinculadas"} à companhia.`;
  }

  if (suspendedLines > 0) {
    const activeLabel = `${activeLines} ${activeLines === 1 ? "linha ativa" : "linhas ativas"}`;
    const suspendedLabel = `${suspendedLines} ${suspendedLines === 1 ? "suspensa" : "suspensas"}`;
    if (vehiclesText) {
      return `${activeLabel}, ${suspendedLabel} e ${vehiclesText} vinculados à companhia.`;
    }
    return `${activeLabel} e ${suspendedLabel} vinculadas à companhia.`;
  }

  const linesText = `${activeLines} ${activeLines === 1 ? "linha operada" : "linhas operadas"} pela companhia`;
  return vehiclesText ? `${linesText} e ${vehiclesText}.` : `${linesText}.`;
}

export {
  COMPANY_LOGOS,
  resolveCompanyLogoConfig,
  resolveCompanyLogo,
  normalizeCompanyField,
  parseReportContact,
  getCompanyLineCounts,
  formatCompanySubtitle,
  formatCompanyOperationalSummary,
};
