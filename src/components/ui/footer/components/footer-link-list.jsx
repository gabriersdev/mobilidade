import {Link} from "react-router-dom";

import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import {EXTERNAL_URLS} from "@/resources/constants.js";
import {footerLinks} from "@/resources/resources.js";

function FooterLinkList() {
  return (
    <ul className="d-flex flex-column g-3 m-0 p-0 footer-link-list">
      <p className="mb-0 text-body-secondary text-small">Outros links</p>
      {footerLinks.map((page, index) => (
        <Link to={page.path} key={index} className="footer-link-list-item ">{page.name}</Link>
      ))}
      <ExternalLink to={EXTERNAL_URLS.GITHUB_REPO} newTab={false} className="footer-link-list-item">Repositório no Github</ExternalLink>
      <ExternalLink to={EXTERNAL_URLS.GITHUB_NEW_ISSUE} newTab={false} className="footer-link-list-item">Reportar erro</ExternalLink>
    </ul>
  );
}

export default FooterLinkList;
