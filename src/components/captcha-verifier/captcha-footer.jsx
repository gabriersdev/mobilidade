import moment from "moment";
import {Button} from "react-bootstrap";
import {Link} from "react-router-dom";

import LiveMapLinks from "@/components/ui/footer/components/live-map-links.jsx";
import {getOpenRouteLinks} from "@/lib/open-routes-utils.js";
import {EXTERNAL_LINK_PROPS} from "@/resources/constants.js";
import {offlineSearchFonts} from "@/resources/offline-infos.js";
import {openRoutes} from "@/resources/open-routes.jsx";

const publicLinks = getOpenRouteLinks(openRoutes)
  .toSorted((a, b) => a.label.localeCompare(b.label));

function CaptchaFooter() {
  const hasOfflineFonts = offlineSearchFonts.some((item) => Boolean(item.label) && Boolean(item.requestURL));

  return (
    <div className="mx-3">
      <footer className="container py-3 bg-body-tertiary mb-3 rounded d-flex gap-3 flex-column mx-auto">
        {hasOfflineFonts ? (
          <section className="d-flex gap-2 flex-column align-items-start">
            <div>
              <span className="d-block text-body-tertiary">Consultas offline</span>
            </div>

            <div className="d-flex gap-2 flex-wrap">
              {offlineSearchFonts.map((font, key) => (
                <Button
                  as={Link}
                  to={font.requestURL}
                  variant="primary"
                  size="sm"
                  className="d-flex flex-wrap align-items-center gap-1"
                  key={key}
                  {...EXTERNAL_LINK_PROPS}
                >
                  <span className="text-base line-clamp-1">
                    {font.label}
                  </span>
                  {(font.requestURL.startsWith("http") || font.requestURL.startsWith("https")) && (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 26" height="16" className="d-none d-md-block" width="16" fill="currentColor" aria-hidden="true">
                      <path d="M5,21q-0.83,0-1.41-0.59T3,19V5Q3,4.17 3.59,3.59T5,3h7V5H5V19H19V12h2v7q0,0.82-0.59,1.41T19,21H5Zm4.7-5.3L8.3,14.3L17.6,5H14V3h7v7H19V6.4L9.7,15.7Z"/>
                    </svg>
                  )}
                </Button>
              ))}
            </div>
          </section>
        ) : (
          <span><i className="bi bi-c-circle" aria-hidden="true"></i> {moment().get("y")} Mobilidade</span>
        )}

        <LiveMapLinks variant="captcha" useSeeMore={false}/>

        {publicLinks.length > 0 && (
          <section className="d-flex gap-2 flex-column align-items-start">
            <div>
              <span className="d-block text-body-tertiary">Acesso livre</span>
            </div>

            <div className="d-flex gap-2 flex-wrap">
              {publicLinks.map((route) => (
                <Button
                  key={route.path}
                  as={Link}
                  to={route.path}
                  variant="info"
                  size="sm"
                >
                  <span className="text-base">
                    {route.label}
                  </span>
                </Button>
              ))}
            </div>
          </section>
        )}
      </footer>
    </div>
  );
}

export default CaptchaFooter;
