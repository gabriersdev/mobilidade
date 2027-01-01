import PropTypes from "prop-types";
import {Image} from "react-bootstrap";

const derMGLowerString = "secretaria de estado de infraestrutura, mobilidade e parcerias";
const vinscolLowerString = "vinscol";

function resolveCompanyLogo(line) {
  const companyName = line?.company_name?.toLowerCase().trim();
  const companyId = Number(line?.company_id);

  if (companyName === derMGLowerString || companyId === 4) {
    return {
      src: "/images/companies/der-mg.png",
      width: 40,
      height: 15,
      roundedClass: "rounded-0",
    };
  }

  if (companyName === vinscolLowerString || companyId === 3) {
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
