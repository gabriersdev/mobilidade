import {useEffect} from "react";
import {useParams} from "react-router-dom";
import {Badge} from "react-bootstrap";

import {useCompany} from "@/hooks/use-company.js";
import {
  formatCompanyOperationalSummary,
  getCompanyLineCounts,
  normalizeCompanyField,
  parseReportContact,
} from "@/lib/company-utils.js";
import Title from "@/components/ui/title/title.jsx";
import Alert from "@/components/ui/alert/alert.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import LineIdentificationCompanyLogo from "@/components/line-identification/line-identification-company-logo.jsx";
import CompanyPlaceholder from "@/pages/company/company-placeholder.jsx";
import CompanyLinesSection from "@/pages/company/company-lines-section.jsx";
import CompanyVehiclesSection from "@/pages/company/company-vehicles-section.jsx";
import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";

const useBreadcrumb = bcAll.useBreadcrumb;

function CompanyDetail() {
  const {id} = useParams();
  const {data, lines, vehicles, loading, error} = useCompany(id);
  const {setLabel} = useBreadcrumb();

  useEffect(() => {
    const breadcrumbKey = `/company/${id}`;

    if (data && String(data.company_id) === String(id)) {
      document.title = `Mobilidade - Companhia ${data.company_name}`;
      setLabel(breadcrumbKey, data.company_name);
      return;
    }

    if (!loading && !data) {
      const fallbackLabel = error ? "Erro ao carregar" : "Companhia não localizada";
      document.title = `Mobilidade - ${fallbackLabel}`;
      setLabel(breadcrumbKey, fallbackLabel);
    }
  }, [data, error, id, loading, setLabel]);

  if (loading) return <CompanyPlaceholder/>;
  if (error) return <FeedbackError code={error.response?.status || 500} text={error.message} type="card"/>;
  if (!data) return <Alert variant="danger" margin="mt-0">Companhia não localizada.</Alert>;

  const description = normalizeCompanyField(data.description);
  const contact = normalizeCompanyField(data.contact);
  const reportContact = parseReportContact(data.report_contact);
  const {totalLines, activeLines, suspendedLines, totalVehicles} = getCompanyLineCounts(data);
  const countVehicles = totalVehicles || vehicles.length;

  return (
    <AnimatedComponents>
      <div className="mb-3">
        <LineIdentificationCompanyLogo companyId={data.company_id} companyName={data.company_name}/>
      </div>

      <span className="text-body-secondary">Companhia</span>

      <div>
        <Title classX="fs-3 d-inline text-body mt-1 p-0 d-block">
          <span className="text-balance" style={{fontSize: "inherit"}}>
            {data.company_name}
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

      <section className="d-flex gap-4 gap-md-5 mt-5 flex-column">
        {description && (
          <div className="d-flex flex-column gap-1">
            <span className="text-body-tertiary">Sobre</span>
            <p className="mb-0">{description}</p>
          </div>
        )}

        <div className="d-flex flex-column gap-1">
          <span className="text-body-tertiary">Contato</span>
          <span>{contact || "Informação não cadastrada."}</span>
        </div>

        <div className="d-flex flex-column gap-1">
          <span className="text-body-tertiary">Canal de reclamações</span>
          {reportContact.isUrl ? (
            <a href={reportContact.href} rel="noreferrer noopener" target="_blank">
              {reportContact.label}
            </a>
          ) : (
            <span>{reportContact.label || "Informação não cadastrada."}</span>
          )}
        </div>

        <div className="d-flex flex-column gap-1">
          <span className="text-body-tertiary">Observações</span>
          <span>{formatCompanyOperationalSummary(data)}</span>
        </div>

        <CompanyLinesSection lines={lines}/>
        <CompanyVehiclesSection vehicles={vehicles}/>
      </section>
    </AnimatedComponents>
  );
}

export default CompanyDetail;
