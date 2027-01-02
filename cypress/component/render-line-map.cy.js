import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import RenderLineMap from "@/components/line/render-line-map.jsx";

function mountRenderLineMap(data) {
  cy.mount(
    createElement(
      MemoryRouter,
      null,
      createElement(RenderLineMap, {data})
    )
  );
}

describe("RenderLineMap", () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
  });

  it("renderiza o mapa estatico dentro do AsyncIframe com controles de recarregamento, tela cheia e relogio", () => {
    const mondayTimestamp = new Date("2026-11-09T12:00:00-03:00").getTime();
    cy.clock(mondayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [{day_type_id: 5, day_type_name: "DIA ÚTIL PC1"}],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 33, day: 5, departure_time: "06:00:00", direction: 1},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    mountRenderLineMap([
      {
        line_id: 33,
        line_number: "4650",
        scope: 2,
        static_map: "about:blank",
      },
    ]);

    cy.wait(["@getDepartureTimes", "@getObservations", "@getDayTypes"]);

    cy.get("#mapa").should("be.visible");
    cy.contains("Linha ao vivo").should("be.visible");
    cy.contains("Mapa estático").should("be.visible");
    cy.contains("button", "Recarregar mapa").should("exist");
    cy.contains("button", "Abrir em tela cheia").should("exist");
    cy.get("#mapa iframe")
      .should("have.attr", "src")
      .and("include", "about:blank?scaleControl=true")
      .and("include", "#12.32");

    cy.get("#mapa iframe").trigger("load");
    cy.get("#mapa .placeholder-glow").should("not.exist");

    cy.contains("button", "Recarregar mapa").click();
    cy.get("#mapa .placeholder-glow").should("exist");
  });

  it("exibe o mapa estatico mesmo quando a linha nao opera no dia atual", () => {
    const sundayTimestamp = new Date("2026-11-08T12:00:00-03:00").getTime();
    cy.clock(sundayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [{day_type_id: 5, day_type_name: "DIA ÚTIL PC1"}],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 33, day: 5, departure_time: "06:00:00", direction: 1},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    mountRenderLineMap([
      {
        line_id: 33,
        line_number: "4650",
        scope: 2,
        static_map: "about:blank",
      },
    ]);

    cy.wait(["@getDepartureTimes", "@getObservations", "@getDayTypes"]);

    cy.contains("Linha ao vivo").should("not.exist");
    cy.contains("Mapa estático").should("be.visible");
    cy.get("#mapa iframe").should("exist");
  });

  it("nao renderiza a secao mapa quando nao ha mapa estatico nem linha ao vivo disponivel", () => {
    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    mountRenderLineMap([
      {
        line_id: 999,
        line_number: "S99",
        scope: 1,
        static_map: "",
      },
    ]);

    cy.wait(["@getDepartureTimes", "@getObservations"]);

    cy.get("#mapa").should("not.exist");
  });
});
