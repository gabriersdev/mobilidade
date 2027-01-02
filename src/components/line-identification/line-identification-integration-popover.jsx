import {forwardRef} from "react";
import PropTypes from "prop-types";
import {Button, ListGroup, ListGroupItem, Popover} from "react-bootstrap";

import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import {currentTableFares, linesWithManualIntegration} from "@/resources/resources.js";

const MANUAL_INTEGRATION_LINE_NUMBERS = new Set(
  linesWithManualIntegration.map((lineNum) => String(lineNum))
);

const LineIdentificationIntegrationPopover = forwardRef(({line, ...props}, ref) => {
  const lineHasIntegration = MANUAL_INTEGRATION_LINE_NUMBERS.has(String(line.line_number));

  if (!lineHasIntegration) {
    return (
      <Popover trigger="click" id="no-accessibility-popover" ref={ref} {...props}>
        <Popover.Header as="h3" className="inter">Integração</Popover.Header>
        <Popover.Body className="text-small">
          Esta linha não possui integração. Isso significa que, se você precisar fazer baldeação para chegar ao seu destino, precisará desembolsar o valor integral de ambas as passagens.
        </Popover.Body>
      </Popover>
    );
  }

  return (
    <Popover trigger="click" id="accessibility-popover" ref={ref} {...props}>
      <Popover.Header as="h3" className="inter">Integração</Popover.Header>
      <Popover.Body className="text-small">
        <ListGroup className="fs-inherit">
          <ListGroupItem className="fs-inherit">
            <span className="fs-inherit text-primary lh-base mb-2 d-block">Linha atual {"->"} Integração MOVE Metropolitano exceto Conexão Aeroporto</span>
            <span className="fs-inherit">Valor à pagar na integração = BRL 8,95 - Tarifa atual</span>
          </ListGroupItem>
          <ListGroupItem className="fs-inherit">
            <span className="fs-inherit text-primary lh-base mb-2 d-block">Linha atual {"->"} Outra linha metropolitana de RIT diferente</span>
            <span className="fs-inherit">Aprox. 50% de desconto na tarifa da linha de destino.</span>
          </ListGroupItem>
          <ListGroupItem className="fs-inherit">
            <span className="fs-inherit text-primary lh-base mb-2 d-block">Linha atual {"->"} Metrô (trem) Belo Horizonte</span>
            <ExternalLink to={currentTableFares} className="fs-inherit">
              <span className="fs-inherit">Consulte a tabela de tarifas</span>
            </ExternalLink>
          </ListGroupItem>
        </ListGroup>

        <ExternalLink to={currentTableFares} className="mt-2 d-block">
          <Button size="sm" className="text-small">
            Tabela de tarifas <span className="fs-inherit d-inline-block" style={{rotate: "-45deg", marginBottom: "1.15px"}}>{"->"}</span>
          </Button>
        </ExternalLink>
      </Popover.Body>
    </Popover>
  );
});

LineIdentificationIntegrationPopover.propTypes = {
  line: PropTypes.object,
};

LineIdentificationIntegrationPopover.displayName = "LineIdentificationIntegrationPopover";

export default LineIdentificationIntegrationPopover;
