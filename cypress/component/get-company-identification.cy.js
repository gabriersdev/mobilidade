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
      .and("have.attr", "src", "/images/companies/vinscol.svg")
      .and("have.attr", "width", "40")
      .and("have.attr", "height", "20")
      .and("have.class", "rounded-0");
  });

  it("exibe logo do DER-MG quando company_name corresponde ao Transporte Coletivo Metropolitano", () => {
    mountCompanyIdentification({company_name: "Transporte Coletivo Metropolitano - MG"});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/der-mg.png")
      .and("have.attr", "width", "40")
      .and("have.attr", "height", "15")
      .and("have.class", "rounded-0");
  });

  it("exibe logo do DER-MG para o nome legado da SEINFRA", () => {
    mountCompanyIdentification({
      company_name: "Secretaria de Estado de Infraestrutura, Mobilidade e Parcerias",
    });

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/der-mg.png");
  });

  it("exibe logo do TCS quando company_name ou company_id corresponde ao TCS", () => {
    mountCompanyIdentification({company_name: "TCS - Transporte Coletivo Suplementar"});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/TCS.png")
      .and("have.attr", "width", "40")
      .and("have.attr", "height", "15")
      .and("have.class", "rounded-0");
  });

  it("resolve o logo por company_id quando company_name nao esta definido", () => {
    mountCompanyIdentification({company_id: 5});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/TCS.png");
  });

  it("exibe fallback padrao para companhias sem logo proprio", () => {
    mountCompanyIdentification({company_id: 99, company_name: "Outra Companhia"});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/mobilidade.png")
      .and("have.attr", "width", "20")
      .and("have.attr", "height", "20")
      .and("have.class", "rounded-1");
  });

  it("exibe fallback padrao quando company_name e company_id nao estao definidos", () => {
    mountCompanyIdentification({});

    cy.get("img")
      .should("be.visible")
      .and("have.attr", "src", "/images/companies/mobilidade.png")
      .and("have.attr", "width", "20")
      .and("have.attr", "height", "20")
      .and("have.class", "rounded-1");
  });
});
