import {createElement} from "react";
import GetCompanyIdentification from "@/components/line/get-company-identification.jsx";

function mountCompanyIdentification(line) {
  cy.mount(createElement(GetCompanyIdentification, {line}));
}

describe("GetCompanyIdentification", () => {
  beforeEach(() => {
    cy.viewport(1024, 768);
  });

  it("exibe logo da Vinscol quando company_name corresponde a Vinscol", () => {
    mountCompanyIdentification({company_name: "Vinscol"});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/vinscol.svg");
  });

  it("exibe logo do DER-MG quando company_name corresponde ao Transporte Coletivo Metropolitano", () => {
    mountCompanyIdentification({company_name: "Transporte Coletivo Metropolitano - MG"});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/der-mg.png");
  });

  it("exibe fallback /favicon.png para companhias sem logo proprio (ex: TCS)", () => {
    mountCompanyIdentification({company_name: "TCS - Transporte Coletivo Suplementar"});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/favicon.png");
  });

  it("exibe fallback /favicon.png quando company_name nao esta definido", () => {
    mountCompanyIdentification({});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/favicon.png");
  });
});
