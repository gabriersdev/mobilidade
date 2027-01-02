import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import {Link} from "react-router-dom";
import infos from "@/resources/infos.jsx";
import {getBarInfoVariant} from "@/resources/bar-info-variants.js";
import Utils from "@/lib/classes/Utils.js";

function BarInfo({items = infos}) {
  const [show, setShow] = useState(false);
  
  useEffect(() => {
    function handleResize() {
      setShow(document.body.offsetWidth > 766);
    }
    
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  
  const validInfos = items.filter((item) => {
    const now = new Date().getTime();
    return now >= new Date(item.init).getTime() && now <= new Date(item.finish).getTime();
  });
  
  function renderInfo(title, message, variantStyles, customIcon) {
    const iconClass = customIcon || variantStyles.iconClass;
    
    return (
      <details className={"container"} open={show}>
        <summary className={`fs-6 mb-0 fw-bold ${variantStyles.titleClass} text-balance bar-info-summary sm-text-center`}>
          {!iconClass.includes("info") && <i className={`bi ${iconClass} me-2`}></i>}
          {Utils.renderText(title)}
        </summary>
        <p className={`text-small mt-2 mb-0 text-balance sm-text-center ${variantStyles.messageClass}`}>
          {Utils.renderText(message)}
        </p>
      </details>
    );
  }
  
  return validInfos.map(({title, message, link, variant, icon}, index) => {
    const variantStyles = getBarInfoVariant(variant);
    
    return (
      <div
        className={`py-4 border-bottom ${variantStyles.containerClass}`}
        data-bar-info-variant={variantStyles.name}
        key={index}
      >
        {link ? (
          <Link to={link} className={"text-decoration-none"}>
            {renderInfo(title, message, variantStyles, icon)}
          </Link>
        ) : (
          <>{renderInfo(title, message, variantStyles, icon)}</>
        )}
      </div>
    );
  });
}

BarInfo.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.node.isRequired,
      message: PropTypes.node.isRequired,
      link: PropTypes.string,
      variant: PropTypes.oneOf(["danger", "warning", "info", "primary", "success", "secondary"]),
      icon: PropTypes.string,
      init: PropTypes.string.isRequired,
      finish: PropTypes.string.isRequired,
    })
  ),
};

export default BarInfo;
