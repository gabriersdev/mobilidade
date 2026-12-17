import PropTypes from "prop-types";
import {Image} from "react-bootstrap";

const DER_MG_NAME = "transporte coletivo metropolitano - mg";
const VINSCOL_NAME = "vinscol";

function resolveCompanyLogo(line) {
  const companyName = line?.company_name?.toLowerCase().trim();
  const companyId = Number(line?.company_id);

  if (companyName === DER_MG_NAME || companyId === 4) {
    return {
      src: "/images/companies/der-mg.png",
      width: 40,
      height: 15,
      roundedClass: "rounded-0",
    };
  }

  if (companyName === VINSCOL_NAME || companyId === 3) {
    return {
      src: "/images/companies/vinscol.svg",
      width: 40,
      height: 20,
      roundedClass: "rounded-0",
    };
  }

  return {
    src: "/favicon.png",
    width: 20,
    height: 20,
    roundedClass: "rounded-1",
  };
}

function GetCompanyIdentification({line}) {
  const {src, width, height, roundedClass} = resolveCompanyLogo(line);
  const altText = line?.company_name
    ? `Logo da companhia ${line.company_name}`
    : "Logo da companhia que opera esta linha";

  return (
    <Image
      src={src}
      alt={altText}
      width={width}
      height={height}
      className={`object-fit-contain ${roundedClass} d-none d-md-block`}
    />
  );
}

GetCompanyIdentification.propTypes = {
  line: PropTypes.object.isRequired,
};

export default GetCompanyIdentification;
