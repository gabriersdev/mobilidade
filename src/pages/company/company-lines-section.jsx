import PropTypes from "prop-types";
import {Link} from "react-router-dom";
import {Badge} from "react-bootstrap";
import {isLineSuspended} from "@/lib/line-status-utils.js";

function CompanyLinesSection({lines}) {
  return (
    <div className="d-flex flex-column gap-1">
      <span className="text-body-tertiary">Linhas</span>

      {lines.length === 0 ? (
        <span>Nenhuma linha vinculada à essa companhia foi encontrada.</span>
      ) : (
        <div className="d-flex flex-wrap gap-2">
          {lines.map((line) => {
            const suspended = isLineSuspended(line);
            const titleText = suspended
              ? `${line.line_name} (linha temporariamente suspensa)`
              : line.line_name;

            return (
              <Badge
                key={line.line_id}
                pill
                as={Link}
                to={`/lines/${line.line_id}`}
                bg={suspended ? undefined : "primary"}
                className={`${suspended ? "bg-warning-subtle text-warning-emphasis" : ""} rounded-5 text-decoration-none`.trim()}
                style={{letterSpacing: "0.5px"}}
                title={titleText}
              >
                N.º {line.line_number}
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}

CompanyLinesSection.propTypes = {
  lines: PropTypes.arrayOf(
    PropTypes.shape({
      line_id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      line_number: PropTypes.string.isRequired,
      line_name: PropTypes.string,
      active: PropTypes.number,
    })
  ).isRequired,
};

export default CompanyLinesSection;
