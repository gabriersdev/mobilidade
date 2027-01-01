import {createElement} from "react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import FeaturedCompanies from "@/components/form-search/featured-companies.jsx";
import CompanyList from "@/pages/company/company-list.jsx";
import CompanyDetail from "@/pages/company/company-detail.jsx";
import BreadcrumbApp from "@/components/breadcrumb-app/breadcrumb-app.jsx";
import {BreadcrumbProvider} from "@/components/breadcrumb-app/breadcrumb-provider.jsx";
import {clearCompaniesCache} from "@/hooks/use-companies.js";

const MOCK_COMPANIES = [
  {
    company_id: 5,
    company_name: "TCS - Transporte Coletivo Suplementar",
    description: "Operação emergencial da Prefeitura Municipal de Sabará.",
    contact: "(31) 97234-7555",
    report_contact: "https://site.sabara.mg.gov.br/cidadao/ouvidoria/",
    count_lines_actives: 11,
    count_lines_suspended: 0,
    count_vehicles: 0,
  },
  {
    company_id: 4,
    company_name: "Transporte Coletivo Metropolitano - MG",
    description: "Consórcios responsáveis pelas linhas metropolitanas da RMBH.",
    contact: "Atendimento Cartão ÓTIMO: (31) 3516-6000.",
    report_contact: "https://www.der.mg.gov.br/fale-conosco",
    count_lines_actives: 32,
    count_lines_suspended: 2,
    count_vehicles: 46,
  },
  {
    company_id: 3,
    company_name: "Vinscol",
    description: "Operou linhas do transporte público de Sabará até outubro de 2026.",
    contact: "-",
    report_contact: "https://site.sabara.mg.gov.br/cidadao/ouvidoria/",
    count_lines_actives: 0,
    count_lines_suspended: 0,
    count_vehicles: 0,
  },
];

function mountWithRouter(element, initialEntries = ["/"]) {
  cy.mount(
    createElement(
      MemoryRouter,
      {initialEntries},
      createElement(BreadcrumbProvider, null, element)
    )
  );
}

describe("FeaturedCompanies", () => {
  beforeEach(() => {
    clearCompaniesCache();
  });

  it("exibe apenas companhias com linhas vinculadas vindas do banco", () => {
    cy.intercept("GET", "**/api/companies?onlyWithLines=true", {
      statusCode: 200,
      body: MOCK_COMPANIES,
    }).as("getFeaturedCompanies");

    mountWithRouter(createElement(FeaturedCompanies));

    cy.wait("@getFeaturedCompanies");
    cy.get('a[href="/company/5"]').should("be.visible");
    cy.get('a[href="/company/4"]').should("be.visible");
    cy.get('a[href="/company/3"]').should("not.exist");
  });

  it("exibe placeholder durante o carregamento", () => {
    cy.intercept("GET", "**/api/companies?onlyWithLines=true", {
      delay: 1200,
      statusCode: 200,
      body: [],
    }).as("getFeaturedDelayed");

    mountWithRouter(createElement(FeaturedCompanies));

    cy.get('[aria-busy="true"]').should("exist");
    cy.get(".placeholder-glow").should("exist");
  });

  it("nao renderiza nada quando nao ha companhias com linhas", () => {
    cy.intercept("GET", "**/api/companies?onlyWithLines=true", {
      statusCode: 200,
      body: [],
    }).as("getFeaturedEmpty");

    mountWithRouter(createElement(FeaturedCompanies));

    cy.wait("@getFeaturedEmpty");
    cy.get("a").should("not.exist");
  });
});

describe("CompanyList (/company)", () => {
  beforeEach(() => {
    clearCompaniesCache();
  });

  it("lista dinamicamente todas as companhias retornadas pela API", () => {
    cy.intercept("GET", "**/api/companies", {
      statusCode: 200,
      body: MOCK_COMPANIES,
    }).as("getCompanies");

    mountWithRouter(createElement(CompanyList), ["/company"]);

    cy.wait("@getCompanies");
    cy.contains("TCS - Transporte Coletivo Suplementar").should("be.visible");
    cy.contains("11 linhas").should("be.visible");
    cy.contains("Transporte Coletivo Metropolitano - MG").should("be.visible");
    cy.contains("30 linhas ativas, 2 suspensas e 46 veículos").should("be.visible");
    cy.contains("Vinscol").should("be.visible");
    cy.contains("Sem linhas ativas").should("be.visible");
  });

  it("exibe apenas linhas suspensas no subtitulo quando todas as linhas da companhia estao suspensas", () => {
    cy.intercept("GET", "**/api/companies", {
      statusCode: 200,
      body: [
        {
          ...MOCK_COMPANIES[0],
          count_lines_actives: 11,
          count_lines_suspended: 11,
        },
      ],
    }).as("getCompaniesAllSuspended");

    mountWithRouter(createElement(CompanyList), ["/company"]);

    cy.wait("@getCompaniesAllSuspended");
    cy.contains("11 linhas suspensas").should("be.visible");
  });

  it("exibe alerta quando nenhuma companhia esta cadastrada", () => {
    cy.intercept("GET", "**/api/companies", {
      statusCode: 200,
      body: [],
    }).as("getCompaniesEmpty");

    mountWithRouter(createElement(CompanyList), ["/company"]);

    cy.wait("@getCompaniesEmpty");
    cy.contains("Nenhuma companhia cadastrada foi encontrada.").should("be.visible");
  });
});

describe("CompanyDetail (/company/:id)", () => {
  beforeEach(() => {
    cy.viewport(1024, 768);
  });

  function mountDetail(id) {
    mountWithRouter(
      createElement(
        "div",
        null,
        createElement(BreadcrumbApp),
        createElement(
          Routes,
          null,
          createElement(Route, {path: "/company/:id", element: createElement(CompanyDetail)})
        )
      ),
      [`/company/${id}`]
    );
  }

  it("exibe placeholder estruturado durante o carregamento dos detalhes", () => {
    cy.intercept("GET", "**/api/companies/4", {
      delay: 1200,
      statusCode: 200,
      body: {
        ...MOCK_COMPANIES[1],
        lines: [],
        vehicles: [],
      },
    }).as("getCompanyDetailDelayed");

    mountDetail(4);

    cy.get('[aria-label="Carregando informações da companhia"]').should("exist");
    cy.get(".placeholder.rounded-pill").should("have.length.at.least", 8);
  });

  it("exibe informacoes dinamicas reunidas da companhia, linhas e veiculos", () => {
    cy.intercept("GET", "**/api/companies/4", {
      statusCode: 200,
      body: {
        ...MOCK_COMPANIES[1],
        lines: [
          {line_id: 10, line_number: "4987", line_name: "Sabará / BH", active: 1},
          {line_id: 11, line_number: "4991", line_name: "Linha Suspensa", active: 2},
        ],
        vehicles: [
          {id: 101, fleetNumber: "30501", identityColor: "#0055aa"},
        ],
      },
    }).as("getCompanyDetail");

    mountDetail(4);

    cy.wait("@getCompanyDetail");
    cy.get("ol.breadcrumb").should("contain", "Mobilidade");
    cy.get("ol.breadcrumb").should("contain", "Companhias");
    cy.get("ol.breadcrumb").should("contain", "Transporte Coletivo Metropolitano - MG");
    cy.contains("Transporte Coletivo Metropolitano - MG").should("be.visible");
    cy.contains(".badge", "30 linhas ativas").should("be.visible");
    cy.contains(".badge", "2 suspensas").should("be.visible");
    cy.contains(".badge", "46 veículos").should("be.visible");
    cy.contains("30 linhas ativas, 2 suspensas e 46 veículos vinculados à companhia.").should("be.visible");
    cy.contains("Consórcios responsáveis pelas linhas metropolitanas da RMBH.").should("be.visible");
    cy.contains("Atendimento Cartão ÓTIMO: (31) 3516-6000.").should("be.visible");
    cy.get('a[href="https://www.der.mg.gov.br/fale-conosco"]')
      .should("be.visible")
      .and("contain", "der.mg.gov.br");
    cy.contains("N.º 4987").should("be.visible");
    cy.contains("N.º 4991")
      .should("be.visible")
      .and("have.class", "bg-warning-subtle");
    cy.contains("30501").should("be.visible");
  });

  it("exibe apenas o badge de linhas suspensas quando todas as linhas da companhia estao suspensas", () => {
    cy.intercept("GET", "**/api/companies/5", {
      statusCode: 200,
      body: {
        ...MOCK_COMPANIES[0],
        count_lines_actives: 11,
        count_lines_suspended: 11,
        lines: [
          {line_id: 1, line_number: "01", line_name: "Linha Suspensa", active: 2},
        ],
        vehicles: [],
      },
    }).as("getCompanyAllSuspended");

    mountDetail(5);

    cy.wait("@getCompanyAllSuspended");
    cy.contains(".badge", /^11 linhas suspensas$/)
      .should("be.visible")
      .and("have.class", "bg-warning-subtle");
    cy.contains(".badge", /^11 linhas$/).should("not.exist");
    cy.contains(".badge", "Sem linhas ativas").should("not.exist");
    cy.contains("11 linhas suspensas vinculadas à companhia.").should("be.visible");
  });

  it("trata com seguranca contato '-' e report_contact invalido ou ausente", () => {
    cy.intercept("GET", "**/api/companies/3", {
      statusCode: 200,
      body: {
        ...MOCK_COMPANIES[2],
        report_contact: "",
        lines: [],
        vehicles: [],
      },
    }).as("getCompanyNoContact");

    mountDetail(3);

    cy.wait("@getCompanyNoContact");
    cy.contains("Vinscol").should("be.visible");
    cy.contains("Sem linhas ativas").should("be.visible");
    cy.contains("Informação não cadastrada.").should("be.visible");
    cy.contains("Nenhuma linha vinculada à essa companhia foi encontrada.").should("be.visible");
  });

  it("exibe alerta quando a companhia retorna 404", () => {
    cy.intercept("GET", "**/api/companies/999", {
      statusCode: 404,
      body: {error: "Companhia não encontrada."},
    }).as("getCompanyNotFound");

    mountDetail(999);

    cy.wait("@getCompanyNotFound");
    cy.get("ol.breadcrumb").should("contain", "Companhia não localizada");
    cy.contains("Companhia não localizada.").should("be.visible");
  });
});
