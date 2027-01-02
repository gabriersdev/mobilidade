import PropTypes from "prop-types";
import {Image} from "react-bootstrap";
import {resolveCompanyLogoConfig} from "@/lib/company-utils.js";

function GetCompanyIdentification({line}) {
  const {src, width, height, roundedClass} = resolveCompanyLogoConfig(line);
  const altText = line?.company_name
    ? `Logo da companhia ${line.company_name}`
    : "Logo da companhia que opera esta linha";
  
  return (
    <Image
      src={src}
      alt={altText}
      loading="lazy"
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
