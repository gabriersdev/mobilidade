import PropTypes from "prop-types";
import {Card as BootstrapCard} from "react-bootstrap";

import Title from "@/components/ui/title/title.jsx";

function getBodyTooltipTitle(children) {
  const stringified = String(children);
  const sanitized = stringified.replace(/[\r\n\b]/g, "")?.substring(0, 200);
  if (sanitized?.match(/<(\w+)>\s*\S*<\/\1>/g) || stringified.includes("[object Object]")) {
    return "";
  }
  return `${children?.toString()?.substring(0, 200)}...`;
}

function CardContent({title, subtitle, badge, children, variant, headerColumn, minHeight}) {
  if (variant === "placeholder") {
    return (
      <div style={{minHeight}} className="justify-content-between align-items-start">
        <BootstrapCard.Header className="d-flex flex-column placeholder-glow gap-1">
          <div className="placeholder fs-2"></div>
        </BootstrapCard.Header><br/>
        <div className="d-flex flex-column placeholder-glow gap-1">
          <div className="placeholder fs-1"></div>
          <div className="placeholder fs-1"></div>
        </div>
        <br/>
        <BootstrapCard.Body className="d-flex flex-column placeholder-glow gap-1" style={{flex: "0 0 auto"}}>
          <div className="placeholder fs-6"></div>
          <div className="placeholder fs-6"></div>
        </BootstrapCard.Body>
      </div>
    );
  }

  if (variant === "placeholder-news") {
    return (
      <div style={{minHeight}} className="justify-content-between align-items-start">
        <BootstrapCard.Header className="d-flex flex-column placeholder-glow gap-1">
          <div className="placeholder fs-2"></div>
          <div className="placeholder fs-2"></div>
        </BootstrapCard.Header><br/>
        <div className="d-flex flex-column placeholder-glow gap-1">
          <div className="placeholder fs-2"></div>
          <div className="placeholder fs-2"></div>
        </div>
        <br/>
        <BootstrapCard.Body className="d-flex flex-column placeholder-glow gap-1" style={{flex: "0 0 auto"}}>
          <div className="placeholder fs-6"></div>
          <div className="placeholder fs-6"></div>
        </BootstrapCard.Body>
      </div>
    );
  }

  return (
    <>
      <BootstrapCard.Header className="d-flex flex-column">
        <div className={`d-flex gap-2 ${headerColumn ? "flex-column align-items-start" : "flex-wrap align-items-center"}`}>
          <Title type="h2" title={title.trim()} classX=" text-ellipsis-2 text-body"/>
          {badge}
        </div>
        <Title type="h2" title={subtitle ? subtitle.trim() : ""} classX=" text-ellipsis-2 text-body-secondary text-balance" color="#4C4C4C"/>
      </BootstrapCard.Header>
      {children && (
        <BootstrapCard.Body style={{flex: "0 0 auto"}}>
          <div className="mt-3 line-clamp-2" title={getBodyTooltipTitle(children)}>
            {children}
          </div>
        </BootstrapCard.Body>
      )}
    </>
  );
}

CardContent.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  badge: PropTypes.node,
  children: PropTypes.node,
  variant: PropTypes.string,
  headerColumn: PropTypes.bool,
  minHeight: PropTypes.string.isRequired,
};

export default CardContent;
