import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import {LineContext} from "@/components/line/line-context.jsx";
import {ListDeparturePoints} from "@/components/list-departure-points/list-departure-points.jsx";

const baseLine = {
  line_number: "4645",
  line_name: "Carvalho de Brito/Belo Horizonte",
  departure_location: "Carvalho de Brito",
  destination_location: "Belo Horizonte",
  company_name: "SEINFRA",
  company_id: 4,
  fare: "7.80",
  has_integration: 0,
  scope: 2,
  type: 1,
  count_departure_times: 6,
};

function mountDeparturePoints(props) {
  cy.mount(
    createElement(
      MemoryRouter,
      null,
      createElement(
        LineContext,
        {line: baseLine},
        createElement(ListDeparturePoints, props)
      )
    )
  );
}

describe("ListDeparturePoints", () => {
  it("exibe indicadores dinamicos de aumento e reducao nos pontos de parada por sentido", () => {
    cy.intercept("POST", "**/api/departure_points/", {
      statusCode: 200,
      body: [
        {departure_point_id: 1, point_name: "Ponto A", direction: 1, order_departure_point: 1, address: "Rua Um, 10", observations: ""},
        {departure_point_id: 2, point_name: "Ponto B", direction: 1, order_departure_point: 2, address: "Rua Dois, 20", observations: ""},
        {departure_point_id: 3, point_name: "Ponto C", direction: 2, order_departure_point: 1, address: "Rua Tres, 30", observations: ""},
      ],
    }).as("getPoints");

    cy.intercept("GET", "**/api/departure-points/51/changes", {
      statusCode: 200,
      body: {
        line_id: 51,
        window_days: 30,
        directions: [
          {
            direction: 1,
            status: "increased",
            hasPreviousData: true,
            isWithinWindow: true,
            currentCount: 2,
            previousCount: 1,
            delta: 1,
            addedCount: 1,
            removedCount: 0,
            editedCount: 0,
            lastModifiedDate: "2026-12-20",
            windowDays: 30,
          },
          {
            direction: 2,
            status: "decreased",
            hasPreviousData: true,
            isWithinWindow: true,
            currentCount: 1,
            previousCount: 3,
            delta: -2,
            addedCount: 0,
            removedCount: 2,
            editedCount: 0,
            lastModifiedDate: "2026-12-22",
            windowDays: 30,
          },
        ],
      },
    }).as("getPointsChanges");

    mountDeparturePoints({
      line_id: 51,
      departure_location: "Paciência",
      destination_location: "Pompéu",
    });

    cy.wait(["@getPoints", "@getPointsChanges"]);

    cy.contains("2 pontos de paradas neste sentido.").should("exist");
    cy.contains("1 pontos de paradas neste sentido.").should("exist");

    cy.get('[data-change-status="increased"]')
      .should("have.attr", "aria-label")
      .and("include", "Aumento de 1 ponto de parada em 20/12/2026 (de 1 para 2).");
    cy.get('[data-change-status="increased"] i').should("have.class", "bi-arrow-up").and("have.class", "text-success");

    cy.get('[data-change-status="decreased"]')
      .should("have.attr", "aria-label")
      .and("include", "Redução de 2 pontos de parada em 22/12/2026 (de 3 para 1).");
    cy.get('[data-change-status="decreased"] i').should("have.class", "bi-arrow-down").and("have.class", "text-danger");
  });

  it("exibe indicador de alteracao mantendo a quantidade e mensagem de janela expirada quando fora dos 30 dias", () => {
    cy.intercept("POST", "**/api/departure_points/", {
      statusCode: 200,
      body: [
        {departure_point_id: 10, point_name: "Ponto X", direction: 1, order_departure_point: 1, address: "Rua X, 100", observations: ""},
        {departure_point_id: 20, point_name: "Ponto Y", direction: 2, order_departure_point: 1, address: "Rua Y, 200", observations: ""},
      ],
    }).as("getPoints");

    cy.intercept("GET", "**/api/departure-points/42/changes", {
      statusCode: 200,
      body: {
        line_id: 42,
        window_days: 30,
        directions: [
          {
            direction: 1,
            status: "modified",
            hasPreviousData: true,
            isWithinWindow: true,
            currentCount: 1,
            previousCount: 1,
            delta: 0,
            addedCount: 0,
            removedCount: 0,
            editedCount: 1,
            lastModifiedDate: "2026-12-28",
            windowDays: 30,
          },
          {
            direction: 2,
            status: "unchanged",
            hasPreviousData: true,
            isWithinWindow: false,
            currentCount: 1,
            previousCount: 1,
            delta: 0,
            addedCount: 0,
            removedCount: 0,
            editedCount: 0,
            lastModifiedDate: "2026-11-01",
            windowDays: 30,
          },
        ],
      },
    }).as("getPointsChanges");

    mountDeparturePoints({
      line_id: 42,
      departure_location: "Sabará",
      destination_location: "Belo Horizonte",
    });

    cy.wait(["@getPoints", "@getPointsChanges"]);

    cy.get('[data-change-status="modified"]')
      .should("have.attr", "aria-label")
      .and("include", "Houve alteração nos pontos de paradas em 28/12/2026 mantendo o total de 1 ponto.");
    cy.get('[data-change-status="modified"] i').should("have.class", "bi-arrow-left-right").and("have.class", "text-warning");

    cy.get('[data-change-status="unchanged"]')
      .should("have.attr", "aria-label")
      .and("equal", "Não houve alteração nos pontos de paradas nos últimos 30 dias");
    cy.get('[data-change-status="unchanged"] i').should("have.class", "bi-dash").and("have.class", "text-primary");
  });

  it("mantem fallback para sem alteracao se a consulta de variacoes falhar", () => {
    cy.intercept("POST", "**/api/departure_points/", {
      statusCode: 200,
      body: [
        {departure_point_id: 1, point_name: "Ponto Final", direction: 0, order_departure_point: 1, address: "Rua Uberlândia, 200", observations: ""},
      ],
    }).as("getPoints");

    cy.intercept("GET", "**/api/departure-points/32/changes", {
      statusCode: 500,
      body: {error: "Erro interno"},
    }).as("getPointsChanges");

    mountDeparturePoints({
      line_id: 32,
      departure_location: "Carvalho de Brito",
      destination_location: "Belo Horizonte",
    });

    cy.wait(["@getPoints", "@getPointsChanges"]);

    cy.contains("1 pontos de paradas neste sentido.").should("exist");
    cy.get('[data-change-status="unchanged"]')
      .should("have.attr", "aria-label")
      .and("equal", "Não houve alteração nos pontos de paradas");
  });
});
