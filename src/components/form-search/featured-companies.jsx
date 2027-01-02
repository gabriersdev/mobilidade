import {Link} from "react-router-dom";
import {Image, OverlayTrigger, Placeholder, Tooltip} from "react-bootstrap";
import {useCompanies} from "@/hooks/use-companies.js";
import {resolveCompanyLogo} from "@/lib/company-utils.js";

function FeaturedCompanies() {
  const {companies, loading, error} = useCompanies({onlyWithLines: true});

  if (loading) {
    return (
      <div
        className="d-flex align-items-center flex-wrap gap-1 justify-content-center my-2 my-md-0"
        aria-busy="true"
        aria-label="Carregando companhias"
      >
        {[0, 1].map((item) => (
          <Placeholder key={item} animation="glow" as="span">
            <Placeholder
              className="rounded-1 d-inline-block"
              style={{width: "75px", height: "25px"}}
            />
          </Placeholder>
        ))}
      </div>
    );
  }

  if (error || companies.length === 0) {
    return null;
  }

  return (
    <div className="d-flex align-items-center flex-wrap gap-1 justify-content-center my-2 my-md-0">
      {companies.map((company) => (
        <OverlayTrigger
          key={company.company_id}
          overlay={
            <Tooltip>
              <p className="m-0 p-0 line-clamp-2">
                Veja as informações da companhia {company.company_name}
              </p>
            </Tooltip>
          }
        >
          <Link to={`/company/${company.company_id}`}>
            <Image
              src={resolveCompanyLogo(company)}
              alt={`Logo da companhia ${company.company_name}`}
              loading="lazy"
              width={75}
              height={25}
              className="object-fit-contain rounded-1"
            />
          </Link>
        </OverlayTrigger>
      ))}
    </div>
  );
}

export default FeaturedCompanies;
