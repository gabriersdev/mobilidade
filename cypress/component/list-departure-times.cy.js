import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import {ListDepartureTimes} from "@/components/list-departure-times/list-departure-times.jsx";

function mountDepartureTimes(props) {
  cy.mount(
    createElement(
      MemoryRouter,
      null,
      createElement(ListDepartureTimes, props)
    )
  );
}

describe("ListDepartureTimes", () => {
  it("isola o itinerario do dia e a contagem por sentido quando apenas um sentido opera no domingo", () => {
    const sundayTimestamp = new Date("2026-11-08T12:00:00-03:00").getTime();
    cy.clock(sundayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [
        {day_type_id: 5, day_type_name: "DIA ÚTIL PC1"},
        {day_type_id: 6, day_type_name: "SÁBADO PC1"},
        {day_type_id: 7, day_type_name: "DOMINGO/FERIADO PC1"},
      ],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 51, day: 5, departure_time: "05:00:00", direction: 1, day_type_id: 5, active: 1},
        {schedule_id: 2, line_id: 51, day: 5, departure_time: "05:40:00", direction: 1, day_type_id: 5, active: 1},
        {schedule_id: 3, line_id: 51, day: 5, departure_time: "05:30:00", direction: 2, day_type_id: 5, active: 1},
        {schedule_id: 4, line_id: 51, day: 5, departure_time: "06:20:00", direction: 2, day_type_id: 5, active: 1},
        {schedule_id: 5, line_id: 51, day: 6, departure_time: "06:30:00", direction: 2, day_type_id: 6, active: 1},
        {schedule_id: 6, line_id: 51, day: 7, departure_time: "09:10:00", direction: 2, day_type_id: 7, active: 1},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    cy.intercept("GET", "**/api/departure-times/51/changes", {
      statusCode: 200,
      body: {line_id: 51, directions: []},
    }).as("getChanges");

    mountDepartureTimes({
      line_id: 51,
      departure_location: "Paciência",
      destination_location: "Pompéu",
      scope: 1,
    });

    cy.wait(["@getDepartureTimes", "@getObservations", "@getChanges", "@getDayTypes"]);

    cy.contains("2 horários de partidas neste sentido.").should("exist");
    cy.contains("4 horários de partidas neste sentido.").should("exist");
    cy.contains("Essa linha não possui horários de partida no quadro de horário de domingo.").should("be.visible");

    cy.contains("Sentido volta - Pompéu -> Paciência").click();

    cy.get(".alert-warning").should("have.length", 1);
    cy.contains("Sentido volta - Pompéu -> Paciência")
      .closest(".accordion-item")
      .within(() => {
        cy.get(".alert-warning").should("not.exist");
        cy.contains("Domingo e feriado - Paciência").should("be.visible");
        cy.contains("HOJE").should("be.visible");
        cy.contains("09:10").should("be.visible");
      });
  });

  it("remove horarios duplicados retornados pela API e mescla suas observacoes", () => {
    const mondayTimestamp = new Date("2026-11-09T12:00:00-03:00").getTime();
    cy.clock(mondayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [
        {day_type_id: 5, day_type_name: "DIA ÚTIL PC1"},
      ],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 101, line_id: 12, day: 5, departure_time: "05:00:00", direction: 0, has_observation: 1},
        {schedule_id: 201, line_id: 12, day: 5, departure_time: "05:00:00", direction: 0, has_observation: 0},
        {schedule_id: 102, line_id: 12, day: 5, departure_time: "05:30:00", direction: 0, has_observation: 0},
        {schedule_id: 202, line_id: 12, day: 5, departure_time: "05:30:00", direction: 0, has_observation: 1},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [
        {departure_time_id: 101, observation_name: "Via Bairro", observation_abrev: "VB"},
        {departure_time_id: 202, observation_name: "Atendimento Escolar", observation_abrev: "AE"},
      ],
    }).as("getObservations");

    cy.intercept("GET", "**/api/departure-times/12/changes", {
      statusCode: 200,
      body: {line_id: 12, directions: []},
    }).as("getChanges");

    mountDepartureTimes({
      line_id: 12,
      departure_location: "Centro",
      destination_location: "Bairro",
      scope: 1,
    });

    cy.wait(["@getDepartureTimes", "@getObservations", "@getChanges", "@getDayTypes"]);

    cy.contains("2 horários de partidas neste sentido.").should("exist");
    cy.contains("2 horários de partidas no horário de").should("exist");
    cy.get("table.table-line-content tbody td").should("have.length", 2);
    cy.contains("td", "05:00").should("contain.text", "VB");
    cy.contains("td", "05:30").should("contain.text", "AE");
  });

  it("exibe alerta de suspensao quando a linha suspensa nao possui horarios", () => {
    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    cy.intercept("GET", "**/api/departure-times/99/changes", {
      statusCode: 200,
      body: {line_id: 99, directions: []},
    }).as("getChanges");

    mountDepartureTimes({
      line_id: 99,
      departure_location: "Centro",
      destination_location: "Bairro",
      scope: 1,
      isSuspended: true,
    });

    cy.wait(["@getDepartureTimes", "@getObservations", "@getChanges"]);

    cy.get(".alert-warning")
      .should("be.visible")
      .and("contain.text", "temporariamente suspensa");
  });

  it("exibe os indicadores dinamicos de aumento e reducao conforme a API", () => {
    const mondayTimestamp = new Date("2026-11-09T12:00:00-03:00").getTime();
    cy.clock(mondayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [
        {day_type_id: 5, day_type_name: "DIA ÚTIL PC1"},
      ],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 71, day: 5, departure_time: "05:00:00", direction: 1},
        {schedule_id: 2, line_id: 71, day: 5, departure_time: "06:00:00", direction: 1},
        {schedule_id: 3, line_id: 71, day: 5, departure_time: "05:30:00", direction: 2},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    cy.intercept("GET", "**/api/departure-times/71/changes", {
      statusCode: 200,
      body: {
        line_id: 71,
        directions: [
          {
            direction: 1,
            status: "increased",
            hasPreviousData: true,
            currentCount: 2,
            previousCount: 1,
            delta: 1,
            addedCount: 1,
            removedCount: 0,
          },
          {
            direction: 2,
            status: "decreased",
            hasPreviousData: true,
            currentCount: 1,
            previousCount: 3,
            delta: -2,
            addedCount: 0,
            removedCount: 2,
          },
        ],
      },
    }).as("getChanges");

    mountDepartureTimes({
      line_id: 71,
      departure_location: "Paciência",
      destination_location: "Pompéu",
      scope: 1,
    });

    cy.wait(["@getDepartureTimes", "@getObservations", "@getChanges", "@getDayTypes"]);

    cy.get('[data-change-status="increased"]')
      .should("have.attr", "aria-label")
      .and("include", "Aumento de 1 horário de partida")
      .and("include", "de 1 para 2");
    cy.get('[data-change-status="increased"] i').should("have.class", "bi-arrow-up").and("have.class", "text-success");

    cy.get('[data-change-status="decreased"]')
      .should("have.attr", "aria-label")
      .and("include", "Redução de 2 horários de partida")
      .and("include", "de 3 para 1");
    cy.get('[data-change-status="decreased"] i').should("have.class", "bi-arrow-down").and("have.class", "text-danger");
  });

  it("exibe indicador de alteracao quando muda o conteudo mantendo a mesma quantidade", () => {
    const mondayTimestamp = new Date("2026-11-09T12:00:00-03:00").getTime();
    cy.clock(mondayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [
        {day_type_id: 5, day_type_name: "DIA ÚTIL PC1"},
      ],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 32, day: 5, departure_time: "05:15:00", direction: 0},
        {schedule_id: 2, line_id: 32, day: 5, departure_time: "06:55:00", direction: 0},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    cy.intercept("GET", "**/api/departure-times/32/changes", {
      statusCode: 200,
      body: {
        line_id: 32,
        directions: [
          {
            direction: 0,
            status: "modified",
            hasPreviousData: true,
            currentCount: 2,
            previousCount: 2,
            delta: 0,
            addedCount: 1,
            removedCount: 1,
          },
        ],
      },
    }).as("getChanges");

    mountDepartureTimes({
      line_id: 32,
      departure_location: "Carvalho de Brito",
      destination_location: "Belo Horizonte",
      scope: 2,
    });

    cy.wait(["@getDepartureTimes", "@getObservations", "@getChanges", "@getDayTypes"]);

    cy.get('[data-change-status="modified"]')
      .should("have.attr", "aria-label")
      .and("include", "Houve alteração no quadro de horários mantendo o total de 2 partidas");
    cy.get('[data-change-status="modified"] i').should("have.class", "bi-arrow-left-right").and("have.class", "text-warning");
  });

  it("mantem fallback para sem alteracao se a consulta de variacoes de horarios falhar", () => {
    const mondayTimestamp = new Date("2026-11-09T12:00:00-03:00").getTime();
    cy.clock(mondayTimestamp, ["Date"]);

    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [
        {day_type_id: 5, day_type_name: "DIA ÚTIL PC1"},
      ],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/departure_times/", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 88, day: 5, departure_time: "05:15:00", direction: 0},
      ],
    }).as("getDepartureTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    cy.intercept("GET", "**/api/departure-times/88/changes", {
      statusCode: 500,
      body: {error: "Erro interno"},
    }).as("getChanges");

    mountDepartureTimes({
      line_id: 88,
      departure_location: "Carvalho de Brito",
      destination_location: "Belo Horizonte",
      scope: 2,
    });

    cy.wait(["@getDepartureTimes", "@getObservations", "@getChanges", "@getDayTypes"]);

    cy.get('[data-change-status="unchanged"]')
      .should("have.attr", "aria-label")
      .and("equal", "Não houve alteração no quadro de horários");
    cy.get('[data-change-status="unchanged"] i').should("have.class", "bi-dash").and("have.class", "text-primary");
  });

  it("oculta o indicador de alteracao atual quando renderizado em modo history", () => {
    cy.intercept("GET", "**/api/day-tipes/", {
      statusCode: 200,
      body: [
        {day_type_id: 5, day_type_name: "DIA ÚTIL PC1"},
      ],
    }).as("getDayTypes");

    cy.intercept("POST", "**/api/history/lines", {
      statusCode: 200,
      body: [
        {schedule_id: 1, line_id: 32, day: 5, departure_time: "05:15:00", direction: 0},
      ],
    }).as("getHistoryTimes");

    cy.intercept("POST", "**/api/departure_times_observations/", {
      statusCode: 200,
      body: [],
    }).as("getObservations");

    mountDepartureTimes({
      line_id: 32,
      departure_location: "Carvalho de Brito",
      destination_location: "Belo Horizonte",
      scope: 2,
      variant: {type: "history", departureTimeDate: "2026-12-20"},
    });

    cy.wait(["@getHistoryTimes", "@getObservations", "@getDayTypes"]);

    cy.contains("1 horários de partidas neste sentido.").should("exist");
    cy.get("[data-change-status]").should("not.exist");
  });
});
