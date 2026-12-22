import {Link} from "react-router-dom";
import {Badge} from "react-bootstrap";
import SeeMore from "@/components/ui/see-more/see-more.jsx";
import useLines from "@/hooks/use-lines.js";
import {isLineSuspended} from "@/lib/line-status-utils.js";

const LineLinks = () => {
  const {data: listLines, requiresVerification} = useLines();

  if (requiresVerification) {
    return (
      <section>
        <p className="mb-0 text-body-secondary text-small mb-1">Linhas em Sabará</p>
        <p className="mb-0 text-body-tertiary">
          Complete a verificação de segurança para listar as linhas.{" "}
          <Link to="/lines" className="link-primary">Verificar acesso</Link>
        </p>
      </section>
    );
  }
  
  return (
    <section>
      <p className="mb-0 text-body-secondary text-small mb-2">Linhas em Sabará</p>
      <SeeMore
        height={100}
        gradientColor="--bs-body-tertiary-bg"
        secGradientColor={"#f8f8f8"}
      >
        <div className={"d-flex flex-row gap-1 align-items-center justify-content-start flex-wrap"}>
          {
            [...listLines]
              .toSorted((a, b) => a.line_number - b.line_number)
              .map((line, i) => {
                const suspended = isLineSuspended(line);
                return (
                  <Link
                    to={`/lines/${line.line_id}`}
                    key={i}
                    title={suspended ? "Linha temporariamente suspensa" : undefined}
                  >
                    <Badge
                      bg={suspended ? undefined : "primary"}
                      pill={true}
                      className={`${suspended ? "bg-warning-subtle text-warning-emphasis" : ""} d-inline-block`.trim()}
                    >
                      <span
                        className={"d-block"}
                        style={{letterSpacing: "0.5px", fontSize: "12.5px"}}
                      >
                        N.º {line.line_number}
                      </span>
                    </Badge>
                  </Link>
                );
              })
          }
        </div>
      </SeeMore>
    </section>
  );
};

export default LineLinks;
