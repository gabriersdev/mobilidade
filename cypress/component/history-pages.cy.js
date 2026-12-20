import {createElement} from "react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import DeparturePoints from "@/pages/history/departure-points/departure-points.jsx";
import HistoryDayDeparturePoints from "@/pages/history/departure-points/history-day-departure-points.jsx";
import HistoryFares from "@/pages/history/fares/history-fares.jsx";
import BreadcrumbApp from "@/components/breadcrumb-app/breadcrumb-app.jsx";
import {BreadcrumbProvider} from "@/components/breadcrumb-app/breadcrumb-provider.jsx";

const MOCK_LINE = {
  line_id: 42,
  line_number: "4999",
  line_name: "Sabará / Belo Horizonte",
  departure_location: "Sabará",
  destination_location: "Belo Horizonte",
  fare: "8.80",
  datetime_last_modify: "2026-12-20T10:00:00.000Z",
};

function mountRoute(routePath, element, initialEntry) {
  cy.mount(
    createElement(
      MemoryRouter,
      {initialEntries: [initialEntry]},
      createElement(
        BreadcrumbProvider,
        null,
        createElement(
          "div",
          null,
          createElement(BreadcrumbApp),
          createElement(
            Routes,
            null,
            createElement(Route, {path: routePath, element})
          )
        )
      )
    )
  );
}

describe("DeparturePoints (/history/departure-points/:id)", () => {
  it("lista datas reais de atualizacao dos pontos com contagem de ativos e inativos", () => {
    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [MOCK_LINE],
    }).as("getLine");

    cy.intercept("GET", "**/api/history/departure-points/42", {
      statusCode: 200,
      body: [
        {
          update_date: "2026-11-22",
          last_update: "2026-11-22 18:50:40",
          count_departure_points: 6,
          active_count: 6,
          inactive_count: 0,
        },
        {
          update_date: "2025-11-07",
          last_update: "2025-11-07 15:01:14",
          count_departure_points: 99,
          active_count: 68,
          inactive_count: 31,
        },
      ],
    }).as("getDpHistory");

    mountRoute(
      "/history/departure-points/:id",
      createElement(DeparturePoints),
      "/history/departure-points/42"
    );

    cy.wait(["@getLine", "@getDpHistory"]);
    cy.contains("Linha 4999 - Sabará ⇄ Belo Horizonte").should("be.visible");
    cy.contains("22/11/2026").should("be.visible");
    cy.contains("6 pontos atualizados").should("be.visible");
    cy.contains("07/11/2025").should("be.visible");
    cy.contains("99 pontos atualizados (68 ativos, 31 inativos)").should("be.visible");
    cy.get('a[href="/history/departure-points/42/2026X11X22"]').should("exist");
    cy.get('a[href="/history/departure-points/42/2025X11X07"]').should("exist");
    cy.contains("20/12/2026").should("not.exist");
  });

  it("exibe alerta informativo quando a linha nao possui historico de pontos", () => {
    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [MOCK_LINE],
    }).as("getLine");

    cy.intercept("GET", "**/api/history/departure-points/42", {
      statusCode: 200,
      body: [],
    }).as("getDpHistoryEmpty");

    mountRoute(
      "/history/departure-points/:id",
      createElement(DeparturePoints),
      "/history/departure-points/42"
    );

    cy.wait(["@getLine", "@getDpHistoryEmpty"]);
    cy.contains("Esta linha não tem histórico de pontos de parada.").should("be.visible");
  });

  it("exibe erro quando a linha nao e encontrada", () => {
    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [],
    }).as("getLineNotFound");

    cy.intercept("GET", "**/api/history/departure-points/999", {
      statusCode: 200,
      body: [],
    }).as("getDpHistoryEmpty");

    mountRoute(
      "/history/departure-points/:id",
      createElement(DeparturePoints),
      "/history/departure-points/999"
    );

    cy.wait(["@getLineNotFound", "@getDpHistoryEmpty"]);
    cy.contains("Linha não encontrada.").should("be.visible");
  });
});

describe("HistoryDayDeparturePoints (/history/departure-points/:id/:date)", () => {
  it("exibe snapshot dos pontos por sentido incluindo badge de inativo", () => {
    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [MOCK_LINE],
    }).as("getLine");

    cy.intercept("POST", "**/api/history/departure-points/", (req) => {
      expect(req.body).to.deep.equal({
        id: "42",
        departurePointDate: "2025-11-07",
      });
      req.reply({
        statusCode: 200,
        body: [
          {
            departure_point_id: 1,
            point_name: "Rodoviária",
            direction: 1,
            order_departure_point: 1,
            address: "Av. Principal, 100",
            observations: "Ponto inicial",
            active: 1,
            datetime_modify: "2025-11-07 15:01:14",
          },
          {
            departure_point_id: 2,
            point_name: "Praça Central",
            direction: 1,
            order_departure_point: 2,
            address: "Rua do Comércio, 50",
            observations: null,
            active: 0,
            datetime_modify: "2025-11-07 15:01:14",
          },
        ],
      });
    }).as("getDpSnapshot");

    mountRoute(
      "/history/departure-points/:id/:date",
      createElement(HistoryDayDeparturePoints),
      "/history/departure-points/42/2025X11X07"
    );

    cy.wait(["@getLine", "@getDpSnapshot"]);
    cy.contains("Snapshot dos pontos de parada atualizados em 07 de novembro de 2025").should("be.visible");
    cy.contains("Av. Principal, 100 - Rodoviária").should("be.visible");
    cy.contains("Ponto inicial").should("be.visible");
    cy.contains("Rua do Comércio, 50 - Praça Central").should("be.visible");
    cy.contains("Inativo").should("be.visible");
    cy.get('a[href="/lines/42#paradas"]').should("exist");
  });

  it("rejeita data invalida na rota", () => {
    mountRoute(
      "/history/departure-points/:id/:date",
      createElement(HistoryDayDeparturePoints),
      "/history/departure-points/42/2025X99X99"
    );

    cy.contains("A data do histórico não é válida.").should("be.visible");
  });
});

describe("HistoryFares (/history/fares/:id)", () => {
  it("exibe historico real de tarifas com moeda formatada, variacao percentual e vigencia", () => {
    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [MOCK_LINE],
    }).as("getLine");

    cy.intercept("GET", "**/api/history/fares/42", {
      statusCode: 200,
      body: [
        {
          fare_history_id: 20,
          fare_id: 8,
          fare_name: null,
          system_id: 3,
          scope: 2,
          value: "9.30",
          previous_value: "8.80",
          increase_percent: "5.6818",
          init_valid_fare: "2027-01-01 00:00:00",
          end_valid_fare: null,
          datetime_modify: "2027-01-01 00:00:00",
          is_current: 1,
        },
        {
          fare_history_id: 8,
          fare_id: 8,
          fare_name: null,
          system_id: 3,
          scope: 2,
          value: "8.80",
          previous_value: null,
          increase_percent: null,
          init_valid_fare: "2026-12-17 11:24:32",
          end_valid_fare: "2026-12-31 23:59:59",
          datetime_modify: "2026-12-17 11:24:32",
          is_current: 0,
        },
      ],
    }).as("getFareHistory");

    mountRoute(
      "/history/fares/:id",
      createElement(HistoryFares),
      "/history/fares/42"
    );

    cy.wait(["@getLine", "@getFareHistory"]);
    cy.contains("Linha 4999 - Sabará ⇄ Belo Horizonte").should("be.visible");
    cy.contains("R$ 9,30").should("be.visible");
    cy.contains("Atual").should("be.visible");
    cy.contains("+5,68%").should("be.visible");
    cy.contains("Vigente desde 01/01/2027").should("be.visible");
    cy.contains("Tarifa anterior: R$ 8,80").should("be.visible");
    cy.contains("R$ 8,80").should("be.visible");
    cy.contains("Vigente de 17/12/2026 até 31/12/2026").should("be.visible");
    cy.contains("BRL").should("not.exist");
    cy.contains("20/12/2026").should("not.exist");
  });

  it("exibe alerta informativo quando a linha nao possui historico de tarifas", () => {
    cy.intercept("POST", "**/api/lines/", {
      statusCode: 200,
      body: [MOCK_LINE],
    }).as("getLine");

    cy.intercept("GET", "**/api/history/fares/42", {
      statusCode: 200,
      body: [],
    }).as("getFareHistoryEmpty");

    mountRoute(
      "/history/fares/:id",
      createElement(HistoryFares),
      "/history/fares/42"
    );

    cy.wait(["@getLine", "@getFareHistoryEmpty"]);
    cy.contains("Esta linha não tem histórico de tarifas.").should("be.visible");
  });
});
