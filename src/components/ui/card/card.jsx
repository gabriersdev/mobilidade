import PropTypes from "prop-types";
import {Card as BootstrapCard} from "react-bootstrap";
import {Link} from "react-router-dom";

import Utils from "@/lib/classes/Utils.js";
import {EXTERNAL_LINK_REL, EXTERNAL_LINK_TARGET} from "@/resources/constants.js";
import CardContent from "./card-content.jsx";
import "./card.css";

const CARD_MIN_HEIGHT = "200px";

function Card({
  title = "Card Title",
  subtitle = "Subtitle",
  badge,
  link,
  children,
  onclick,
  variant,
  headerColumn = false,
}) {
  const content = (
    <CardContent
      title={title}
      subtitle={subtitle}
      badge={badge}
      variant={variant}
      headerColumn={headerColumn}
      minHeight={CARD_MIN_HEIGHT}
    >
      {children}
    </CardContent>
  );

  if (link) {
    const trimmedLink = link.trim();
    return (
      <BootstrapCard
        className="bg-body-tertiary text-decoration-none"
        as={Link}
        to={trimmedLink}
        rel={EXTERNAL_LINK_REL}
        target={Utils.isSameDomain(trimmedLink) ? "_self" : EXTERNAL_LINK_TARGET}
        style={{minHeight: CARD_MIN_HEIGHT}}
      >
        {content}
      </BootstrapCard>
    );
  }

  if (typeof onclick === "function") {
    return (
      <BootstrapCard className="bg-body-tertiary cursor-pointer" onClick={onclick} style={{minHeight: CARD_MIN_HEIGHT}}>
        {content}
      </BootstrapCard>
    );
  }

  return (
    <BootstrapCard className="bg-body-tertiary" style={{minHeight: CARD_MIN_HEIGHT}}>
      {content}
    </BootstrapCard>
  );
}

Card.propTypes = {
  title: PropTypes.string,
  subtitle: PropTypes.string,
  link: PropTypes.string,
  badge: PropTypes.node,
  onclick: PropTypes.func,
  children: PropTypes.node,
  variant: PropTypes.string,
  headerColumn: PropTypes.bool,
};

export default Card;
