import {useEffect} from "react";
import {useParams} from "react-router-dom";

import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";
import Alert from "@/components/ui/alert/alert.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import {useCompany} from "@/hooks/use-company.js";
import {
  formatCompanyOperationalSummary,
  getCompanyLineCounts,
  normalizeCompanyField,
  parseReportContact,
} from "@/lib/company-utils.js";
import CompanyDetailHeader from "./company-detail-header.jsx";
import CompanyLinesSection from "./company-lines-section.jsx";
import CompanyPlaceholder from "./company-placeholder.jsx";
import CompanyVehiclesSection from "./company-vehicles-section.jsx";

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
      <CompanyDetailHeader
        company={data}
        totalLines={totalLines}
        activeLines={activeLines}
        suspendedLines={suspendedLines}
        countVehicles={countVehicles}
      />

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
            <ExternalLink href={reportContact.href}>
              {reportContact.label}
            </ExternalLink>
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
