import PropTypes from "prop-types";
import {Image} from "react-bootstrap";
import {Link} from "react-router-dom";
import {resolveCompanyLogo} from "@/lib/company-utils.js";

function LineIdentificationCompanyLogo({companyId, companyName}) {
  const imgSrc = resolveCompanyLogo({company_id: companyId, company_name: companyName});
  const altText = companyName
    ? `Logo da companhia ${companyName}`
    : "Logo da companhia que opera esta linha";

  return (
    <Link to={`/company/${companyId}`}>
      <Image
        src={imgSrc}
        alt={altText}
        width={100}
        height={50}
        className="object-fit-contain rounded-1"
      />
    </Link>
  );
}

LineIdentificationCompanyLogo.propTypes = {
  companyId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  companyName: PropTypes.string,
};

export default LineIdentificationCompanyLogo;
