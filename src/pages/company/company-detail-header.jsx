import PropTypes from "prop-types";
import {Badge} from "react-bootstrap";

import LineIdentificationCompanyLogo from "@/components/line-identification/line-identification-company-logo.jsx";
import Title from "@/components/ui/title/title.jsx";

function CompanyDetailHeader({company, totalLines, activeLines, suspendedLines, countVehicles}) {
  return (
    <>
      <div className="mb-3">
        <LineIdentificationCompanyLogo companyId={company.company_id} companyName={company.company_name}/>
      </div>

      <span className="text-body-secondary">Companhia</span>

      <div>
        <Title classX="fs-3 d-inline text-body mt-1 p-0 d-block">
          <span className="text-balance" style={{fontSize: "inherit"}}>
            {company.company_name}
          </span>
        </Title>
      </div>

      <div className="d-flex flex-wrap gap-2 mt-2">
        {totalLines === 0 && (
          <Badge pill bg={undefined} className="bg-secondary-subtle text-secondary-emphasis">
            Sem linhas ativas
          </Badge>
        )}
        {activeLines > 0 && (
          <Badge pill bg={undefined} className="bg-primary-subtle text-primary-emphasis">
            {suspendedLines > 0
              ? `${activeLines} ${activeLines === 1 ? "linha ativa" : "linhas ativas"}`
              : `${activeLines} ${activeLines === 1 ? "linha" : "linhas"}`}
          </Badge>
        )}
        {suspendedLines > 0 && (
          <Badge pill bg={undefined} className="bg-warning-subtle text-warning-emphasis">
            {activeLines === 0
              ? `${suspendedLines} ${suspendedLines === 1 ? "linha suspensa" : "linhas suspensas"}`
              : `${suspendedLines} ${suspendedLines === 1 ? "suspensa" : "suspensas"}`}
          </Badge>
        )}
        {countVehicles > 0 && (
          <Badge pill bg={undefined} className="bg-secondary-subtle text-secondary-emphasis">
            {countVehicles} {countVehicles === 1 ? "veículo" : "veículos"}
          </Badge>
        )}
      </div>
    </>
  );
}

CompanyDetailHeader.propTypes = {
  company: PropTypes.object.isRequired,
  totalLines: PropTypes.number.isRequired,
  activeLines: PropTypes.number.isRequired,
  suspendedLines: PropTypes.number.isRequired,
  countVehicles: PropTypes.number.isRequired,
};

export default CompanyDetailHeader;
