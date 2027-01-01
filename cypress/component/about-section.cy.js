import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import AboutSection from "@/components/line/about-section.jsx";

const GENERIC_TEXT =
  "Linha de transporte público de Sabará-MG. As informações são verificadas periodicamente. Se algo estiver errado, envie um reporte.";

function mountAboutSection(line) {
  cy.mount(
    createElement(
      MemoryRouter,
      null,
      createElement(AboutSection, {line})
    )
  );
}

describe("AboutSection", () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
  });

  it("exibe prefixo RIT e a coluna description quando preenchida para company_id 4", () => {
    mountAboutSection({
      line_id: 20,
      line_number: "4987",
      company_id: 4,
      description: "Liga Sabará ao Centro de Belo Horizonte via MG-05.",
      count_access: 42,
    });

    cy.get("#resume p.text-white")
      .should("be.visible")
      .and("have.text", "RIT 4. Liga Sabará ao Centro de Belo Horizonte via MG-05.");
  });

  it("mantem o texto generico com prefixo RIT quando description estiver ausente ou vazia para company_id 4", () => {
    mountAboutSection({
      line_id: 20,
      line_number: "4987",
      company_id: 4,
      description: "   ",
      count_access: 15,
    });

    cy.get("#resume p.text-white").should("have.text", `RIT 4. ${GENERIC_TEXT}`);
  });

  it("trata description null e hifen como ausentes e mantem texto generico", () => {
    mountAboutSection({
      line_id: 20,
      line_number: "4987",
      company_id: 4,
      description: null,
    });

    cy.get("#resume p.text-white").should("have.text", `RIT 4. ${GENERIC_TEXT}`);

    mountAboutSection({
      line_id: 20,
      line_number: "4987",
      company_id: 4,
      description: "-",
    });

    cy.get("#resume p.text-white").should("have.text", `RIT 4. ${GENERIC_TEXT}`);
  });

  it("exibe apenas a coluna description sem prefixo RIT para outras companhias", () => {
    mountAboutSection({
      line_id: 50,
      line_number: "S07",
      company_id: 5,
      description: "Atende os bairros de Sabará pelo Transporte Coletivo Suplementar.",
      count_access: 10,
    });

    cy.get("#resume p.text-white").should(
      "have.text",
      "Atende os bairros de Sabará pelo Transporte Coletivo Suplementar."
    );
  });

  it("mantem o texto generico sem prefixo RIT quando nao ha description para outras companhias", () => {
    mountAboutSection({
      line_id: 50,
      line_number: "S07",
      company_id: 5,
    });

    cy.get("#resume p.text-white").should("have.text", GENERIC_TEXT);
  });

  it("evita duplicar o prefixo RIT quando description ja inicia com RIT X", () => {
    mountAboutSection({
      line_id: 20,
      line_number: "4987",
      company_id: 4,
      description: "RIT 4. Linha metropolitana operada pelo Consórcio Estrada Real.",
    });

    cy.get("#resume p.text-white").should(
      "have.text",
      "RIT 4. Linha metropolitana operada pelo Consórcio Estrada Real."
    );
  });
});
