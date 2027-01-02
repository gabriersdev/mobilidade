import {Fragment} from "react";
import {Link} from "react-router-dom";
import {Placeholder} from "react-bootstrap";
import PropTypes from "prop-types";

function CityCompaniesText({companies, loading, error}) {
  if (loading) {
    return (
      <Placeholder
        animation="glow"
        as="span"
        aria-busy="true"
        aria-label="Carregando companhias da cidade"
      >
        <Placeholder
          className="rounded-1 d-inline-block align-middle"
          style={{width: "180px", height: "0.95em"}}
        />
      </Placeholder>
    );
  }

  if (error) {
    return null;
  }

  const companyList = Array.isArray(companies) ? companies : [];

  if (companyList.length === 0) {
    return "No momento, não há companhias com linhas ativas cadastradas na cidade.";
  }

  if (companyList.length === 1) {
    const [company] = companyList;
    return (
      <>
        As linhas ativas na cidade são operadas pela companhia{" "}
        <Link to={`/company/${company.company_id}`} className="text-primary">
          {company.company_name}
        </Link>
        .
      </>
    );
  }

  return (
    <>
      As linhas ativas na cidade são operadas pelas companhias{" "}
      {companyList.map((company, index) => {
        const isLast = index === companyList.length - 1;
        const isSecondToLast = index === companyList.length - 2;
        let separator = "";

        if (!isLast) {
          separator = isSecondToLast ? " e " : ", ";
        }

        return (
          <Fragment key={company.company_id}>
            <Link to={`/company/${company.company_id}`} className="text-primary">
              {company.company_name}
            </Link>
            {separator}
          </Fragment>
        );
      })}
      .
    </>
  );
}

CityCompaniesText.propTypes = {
  companies: PropTypes.arrayOf(
    PropTypes.shape({
      company_id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      company_name: PropTypes.string.isRequired,
    })
  ),
  loading: PropTypes.bool,
  error: PropTypes.any,
};

export default CityCompaniesText;
