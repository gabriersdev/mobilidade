import PropTypes from "prop-types";
import {Link} from "react-router-dom";
import {Badge} from "react-bootstrap";
import SeeMore from "@/components/ui/see-more/see-more.jsx";
import liveMaps from "@/resources/live-map.js";
import {traditionalRedirectProps} from "@/resources/resources.js";

function getValidLiveMapEntries(maps) {
  if (!maps || typeof maps !== "object") {
    return [];
  }

  return Object.entries(maps)
    .filter(([, entry]) => Array.isArray(entry) && Boolean(entry[0]) && Boolean(entry[1]))
    .map(([lineId, [lineNumber, url]]) => ({
      lineId,
      lineNumber: String(lineNumber),
      url,
    }))
    .toSorted((a, b) => a.lineNumber.localeCompare(b.lineNumber, undefined, {numeric: true}));
}

const defaultLiveMapEntries = getValidLiveMapEntries(liveMaps);

function LiveMapLinks({
  title = "Mapas offline",
  maps = liveMaps,
  useSeeMore = true,
  variant = "footer",
}) {
  const entries = maps === liveMaps ? defaultLiveMapEntries : getValidLiveMapEntries(maps);

  if (entries.length === 0) {
    return null;
  }

  const isCaptchaVariant = variant === "captcha";
  const badgesList = (
    <div
      className={
        isCaptchaVariant
          ? "d-flex gap-2 flex-wrap"
          : "d-flex flex-row column-gap-2 row-gap-1 align-items-center justify-content-start flex-wrap"
      }
    >
      {entries.map((entry) => (
        <Link
          key={entry.lineId}
          to={entry.url}
          className="text-decoration-none"
          {...traditionalRedirectProps}
        >
          <Badge bg="primary" pill={true} className="d-inline-block">
            <span
              className="d-block"
              style={{letterSpacing: "0.5px", fontSize: "12.5px"}}
            >
              N.º {entry.lineNumber}
            </span>
          </Badge>
        </Link>
      ))}
    </div>
  );

  const content = useSeeMore ? (
    <SeeMore
      height={100}
      gradientColor="--bs-body-tertiary-bg"
      secGradientColor="#f8f8f8"
    >
      {badgesList}
    </SeeMore>
  ) : (
    badgesList
  );

  if (isCaptchaVariant) {
    return (
      <section className="d-flex gap-2 flex-column align-items-start">
        <div>
          <span className="d-block text-body-tertiary">{title}</span>
        </div>
        {content}
      </section>
    );
  }

  return (
    <section>
      <p className="mb-0 text-body-secondary text-small mb-2">{title}</p>
      {content}
    </section>
  );
}

LiveMapLinks.propTypes = {
  title: PropTypes.string,
  maps: PropTypes.objectOf(PropTypes.arrayOf(PropTypes.string)),
  useSeeMore: PropTypes.bool,
  variant: PropTypes.oneOf(["footer", "captcha"]),
};

export default LiveMapLinks;
