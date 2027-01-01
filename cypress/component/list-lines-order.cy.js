import {createElement} from "react";
import {MemoryRouter, Route, Routes, useParams} from "react-router-dom";
import ListLines from "@/components/line/list-lines.jsx";
import GetAndListLines from "@/components/get-and-list-lines/get-and-list-lines.jsx";
import Search from "@/components/search/search.jsx";
import Line from "@/components/line/line.jsx";
import LineLinks from "@/components/ui/footer/components/line-links.jsx";
import LiveLinesAtPoint from "@/components/live/live-lines-at-point.jsx";
import Guide from "@/pages/guide/guide.jsx";
import {CaptchaContext} from "@/components/captcha-verifier/captcha-context-obj.js";
import {BreadcrumbProvider} from "@/components/breadcrumb-app/breadcrumb-provider.jsx";
import {clearLinesCache} from "@/hooks/use-lines.js";

function mountWithProviders(element, initialEntries = ["/"]) {
  cy.mount(
    createElement(
      MemoryRouter,
      {initialEntries},
      createElement(
        CaptchaContext.Provider,
        {value: {isVerified: true}},
        createElement(BreadcrumbProvider, null, element)
      )
    )
  );
}

function LineRedirectProbe() {
  const {id} = useParams();
  return createElement("div", {"data-testid": "redirected-line"}, `Linha redirecionada: ${id}`);
}

describe("Ocultação de linhas suspensas (active = 2) nas listagens e pesquisas", () => {
  const sampleLines = [
    {
      line_id: 1,
      line_number: "4600",
      line_name: "Sabará / BH",
      departure_location: "Sabará",
      destination_location: "Belo Horizonte",
      fare: "8.50",
      type: 2,
      company_name: "Viação A",
      active: 2,
    },
    {
      line_id: 2,
      line_number: "4988",
      line_name: "Sabará / BH",
      departure_location: "Sabará",
      destination_location: "Belo Horizonte",
      fare: "8.80",
      type: 1,
      company_name: "Viação B",
      active: 1,
    },
    {
      line_id: 3,
      line_number: "4610",
      line_name: "Centro / BH",
      departure_location: "Centro",
      destination_location: "Belo Horizonte",
      fare: "7.90",
      type: 1,
      company_name: "Viação C",
      active: 1,
    },
    {
      line_id: 4,
      line_number: "4992",
      line_name: "Paciência / BH",
      departure_location: "Paciência",
      destination_location: "Belo Horizonte",
      fare: "8.80",
      type: 5,
      company_name: "Viação A",
      active: 2,
    },
  ];

  beforeEach(() => {
    clearLinesCache();
  });

  it("oculta linhas suspensas em ListLines, preserva ordenacao e remove tipos exclusivos delas", () => {
    cy.viewport(1280, 720);
    mountWithProviders(createElement(ListLines, {data: sampleLines}));

    cy.get("a[href^='/lines/']").then(($links) => {
      const hrefs = [...$links].map((el) => el.getAttribute("href"));
      expect(hrefs).to.deep.equal(["/lines/3", "/lines/2"]);
    });

    cy.contains("N.º 4600").should("not.exist");
    cy.contains("N.º 4992").should("not.exist");

    cy.contains("button", "Tipo de Linha").click();
    cy.contains(".dropdown-item", "Executivo Urbano").should("not.exist");
    cy.contains(".dropdown-item", "Seletivo").should("not.exist");
    cy.contains(".dropdown-item", "Coletivo Urbano").should("exist");

    cy.contains("button", "Ordenar por").click();
    cy.contains(".dropdown-item", "Número decrescente").click();

    cy.get("a[href^='/lines/']").then(($links) => {
      const hrefs = [...$links].map((el) => el.getAttribute("href"));
      expect(hrefs).to.deep.equal(["/lines/2", "/lines/3"]);
    });
  });

  it("oculta linhas suspensas nos resultados de pesquisa e exibe estado vazio quando apenas suspensas correspondem", () => {
    cy.viewport(1280, 720);
    cy.intercept("POST", "**/api/lines/search/", {
      statusCode: 200,
      body: [sampleLines[0], sampleLines[3]],
    }).as("searchOnlySuspended");

    mountWithProviders(
      createElement(
        Routes,
        null,
        createElement(Route, {path: "/search", element: createElement(Search, {value: "4992"})}),
        createElement(Route, {path: "/lines/:id", element: createElement(LineRedirectProbe)})
      ),
      ["/search"]
    );

    cy.wait("@searchOnlySuspended");
    cy.contains("Nenhuma linha encontrada").should("be.visible");
    cy.get('[data-testid="redirected-line"]').should("not.exist");
  });

  it("redireciona para a unica linha ativa quando a pesquisa tambem retorna linhas suspensas", () => {
    cy.intercept("POST", "**/api/lines/search/", {
      statusCode: 200,
      body: [sampleLines[0], sampleLines[1]],
    }).as("searchMixedSingleActive");

    mountWithProviders(
      createElement(
        Routes,
        null,
        createElement(Route, {path: "/search", element: createElement(Search, {value: "Sabara"})}),
        createElement(Route, {path: "/lines/:id", element: createElement(LineRedirectProbe)})
      ),
      ["/search"]
    );

    cy.wait("@searchMixedSingleActive");
    cy.get('[data-testid="redirected-line"]').should("contain.text", "Linha redirecionada: 2");
  });

  it("oculta linhas suspensas em GetAndListLines (principais e similares) e no rodape LineLinks", () => {
    cy.viewport(1280, 720);
    cy.intercept("GET", "**/api/lines/main", {
      statusCode: 200,
      body: sampleLines,
    }).as("getMainLines");

    cy.intercept("GET", "**/api/lines/", {
      statusCode: 200,
      body: sampleLines,
    }).as("getAllLines");

    mountWithProviders(
      createElement(
        "div",
        null,
        createElement(GetAndListLines, {variant: "main"}),
        createElement(LineLinks)
      )
    );

    cy.wait(["@getMainLines", "@getAllLines"]);
    cy.contains("N.º 4988").should("be.visible");
    cy.contains("N.º 4610").should("be.visible");
    cy.contains("N.º 4600").should("not.exist");
    cy.contains("N.º 4992").should("not.exist");
  });

  it("oculta linhas suspensas em LiveLinesAtPoint por status active e por conjunto de IDs suspensos", () => {
    cy.intercept("POST", "**/api/predictions/departure-points/lines", {
      statusCode: 200,
      body: [
        {line_id: 2, line_number: "4988", active: 1},
        {line_id: 4, line_number: "4992", active: 2},
        {line_id: 1, line_number: "4600"},
      ],
    }).as("getPointLines");

    mountWithProviders(
      createElement(LiveLinesAtPoint, {
        data: [],
        departurePointSelected: {id: 4095},
        suspendedLineIds: new Set(["1"]),
      })
    );

    cy.wait("@getPointLines");
    cy.contains("Linhas que param ou partem daqui (1)").should("be.visible");
    cy.contains("4988").should("be.visible");
    cy.contains("4992").should("not.exist");
    cy.contains("4600").should("not.exist");
  });

  it("nao resolve linha suspensa por numero na URL, mas mantem acesso direto pelo line_id da pagina da companhia", () => {
    cy.intercept("POST", "**/api/lines/search/", {
      statusCode: 200,
      body: [sampleLines[3]],
    }).as("searchLineNumber");

    mountWithProviders(createElement(Line, {id: "4992"}));

    cy.wait("@searchLineNumber");
    cy.contains("Informações sobre a linha não foram encontradas.").should("be.visible");

    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [
        {
          line_id: 4,
          line_number: "4992",
          line_name: "Paciência / Belo Horizonte",
          departure_location: "Paciência",
          destination_location: "Belo Horizonte",
          company_id: 4,
          company_name: "Transporte Coletivo Metropolitano - MG",
          fare: "8.80",
          type: "Coletivo",
          scope: 1,
          active: 2,
        },
      ],
    }).as("getSuspendedById");
    cy.intercept("POST", "**/api/departure_times/", {statusCode: 200, body: []});
    cy.intercept("POST", "**/api/departure_times_observations/", {statusCode: 200, body: []});
    cy.intercept("POST", "**/api/departure_points/", {statusCode: 200, body: []});
    cy.intercept("POST", "**/api/line_warnings/", {statusCode: 200, body: []});
    cy.intercept("POST", "**/api/recharge_points/", {statusCode: 200, body: []});
    cy.intercept("POST", "**/api/lines/similar-lines", {statusCode: 200, body: []});
    cy.intercept("POST", "**/api/weather/", {statusCode: 200, body: {}});
    cy.intercept("GET", "**/api/day-tipes/", {statusCode: 200, body: []});

    mountWithProviders(createElement(Line, {id: "4"}));

    cy.wait("@getSuspendedById");
    cy.contains("Linha 4992").should("be.visible");
    cy.contains("Suspensa").should("be.visible");
    cy.contains("Esta linha está temporariamente suspensa").should("be.visible");
  });

  it("oculta linhas suspensas em linhas similares e exibe estado vazio quando content contem apenas suspensas", () => {
    cy.intercept("POST", "**/api/lines/similar-lines", {
      statusCode: 200,
      body: sampleLines,
    }).as("getSimilarLines");

    mountWithProviders(
      createElement(
        "div",
        null,
        createElement(GetAndListLines, {variant: "similar-lines", params: {line_id: 2}}),
        createElement(GetAndListLines, {content: [sampleLines[0], sampleLines[3]]})
      )
    );

    cy.wait("@getSimilarLines");
    cy.contains("N.º 4988").should("be.visible");
    cy.contains("N.º 4610").should("be.visible");
    cy.contains("N.º 4600").should("not.exist");
    cy.contains("N.º 4992").should("not.exist");
    cy.contains("Nenhuma linha encontrada").should("be.visible");
  });

  it("oculta linhas suspensas e enderecos sem linhas ativas no Guia", () => {
    cy.intercept("GET", "**/api/guide", {
      statusCode: 200,
      body: {
        "Avenida Principal": [
          {lineId: 2, lineNumber: "4988", lineName: "Sabará / BH", active: 1, data: {departure_point_id: 10}},
          {lineId: 4, lineNumber: "4992", lineName: "Paciência / BH", active: 2, data: {departure_point_id: 11}},
        ],
        "Rua Somente Suspensa": [
          {lineId: 1, lineNumber: "4600", lineName: "Sabará / BH", data: {departure_point_id: 12, active: 2}},
        ],
      },
    }).as("getGuide");

    mountWithProviders(createElement(Guide), ["/guide"]);

    cy.wait("@getGuide");
    cy.contains("Avenida Principal").should("be.visible");
    cy.contains("Linha 4988").should("be.visible");
    cy.contains("Linha 4992").should("not.exist");
    cy.contains("Rua Somente Suspensa").should("not.exist");
  });
});
