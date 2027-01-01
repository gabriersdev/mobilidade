import {Image} from "react-bootstrap";

import {useCompanies} from "@/hooks/use-companies.js";
import {
  formatCompanySubtitle,
  normalizeCompanyField,
  resolveCompanyLogo,
} from "@/lib/company-utils.js";
import Title from "@/components/ui/title/title.jsx";
import Grid from "@/components/ui/grid/grid.jsx";
import Card from "@/components/ui/card/card.jsx";
import Alert from "@/components/ui/alert/alert.jsx";
import FeedbackError from "@/components/ui/feedback-error/feedback-error.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";

function CompanyList() {
  const {companies, loading, error} = useCompanies();

  function renderContent() {
    if (loading) {
      return (
        <Grid>
          {[0, 1, 2].map((item) => (
            <Card key={item} variant="placeholder"/>
          ))}
        </Grid>
      );
    }

    if (error) {
      return (
        <FeedbackError
          code={error.response?.status || 500}
          text={error.message}
          type="card"
        />
      );
    }

    if (companies.length === 0) {
      return (
        <Alert variant="info" margin="mt-0">
          Nenhuma companhia cadastrada foi encontrada.
        </Alert>
      );
    }

    return (
      <Grid>
        {companies.map((company) => (
          <Card
            key={company.company_id}
            title={company.company_name}
            subtitle={formatCompanySubtitle(company)}
            link={`/company/${company.company_id}`}
            badge={
              <Image
                src={resolveCompanyLogo(company)}
                alt={`Logo da companhia ${company.company_name}`}
                loading="lazy"
                width={75}
                height={25}
                className="object-fit-contain rounded-1 mt-1"
              />
            }
          >
            {normalizeCompanyField(company.description) ||
              "Informações sobre a companhia de transporte público."}
          </Card>
        ))}
      </Grid>
    );
  }

  return (
    <div className="d-flex flex-column gap-4 gap-sm-5">
      <AnimatedComponents>
        <hgroup>
          <Title title="Companhias" id="topo" classX="text-body-secondary"/>
          <span>Informações sobre as companhias de transporte público.</span>
        </hgroup>
        {renderContent()}
      </AnimatedComponents>
    </div>
  );
}

export default CompanyList;
