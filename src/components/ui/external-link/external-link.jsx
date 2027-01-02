import PropTypes from "prop-types";
import {Link} from "react-router-dom";

import {EXTERNAL_LINK_PROPS, EXTERNAL_LINK_REL} from "@/resources/constants.js";

function ExternalLink({
  href,
  to,
  as: Component,
  newTab = true,
  children,
  ...props
}) {
  const securityProps = newTab ? EXTERNAL_LINK_PROPS : {rel: EXTERNAL_LINK_REL};

  if (Component === Link || (to && !href)) {
    const TargetComponent = Component || Link;
    return (
      <TargetComponent to={to || href} {...securityProps} {...props}>
        {children}
      </TargetComponent>
    );
  }

  return (
    <a href={href || to} {...securityProps} {...props}>
      {children}
    </a>
  );
}

ExternalLink.propTypes = {
  href: PropTypes.string,
  to: PropTypes.string,
  as: PropTypes.elementType,
  newTab: PropTypes.bool,
  children: PropTypes.node,
};

export default ExternalLink;
