import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import CityInfoHeader from "@/components/city-info-header/city-info-header.jsx";
import {clearCitySummaryCache} from "@/hooks/use-city-summary.js";

function mountCityInfoHeader(props = {}) {
  cy.mount(
    createElement(
      MemoryRouter,
      {initialEntries: ["/sabara"]},
      createElement(CityInfoHeader, props)
    )
  );
}

describe("CityInfoHeader (/sabara)", () => {
  beforeEach(() => {
    clearCitySummaryCache();
    cy.intercept("POST", "**/api/weather/**", {
      statusCode: 200,
      body: {},
    }).as("getWeather");
  });

  it("exibe placeholders durante o carregamento do resumo da cidade", () => {
    cy.intercept("GET", "**/api/cities/sabara/summary", {
      delay: 1200,
      statusCode: 200,
      body: {
        city: {city_id: 1, city_name: "Sabará", slug: "sabara"},
        reference_date: "2027-01-01",
        timezone: "America/Sao_Paulo",
        active_lines_count: 41,
        operating_lines_today_count: 22,
        scheduled_departures_today_count: 287,
        companies: [],
      },
    }).as("getCitySummaryDelayed");

    mountCityInfoHeader();

    cy.get('[aria-label="Carregando companhias da cidade"]').should("exist");
    cy.get('[aria-label="Carregando resumo operacional da cidade"]').should("exist");
    cy.get(".placeholder-glow").should("exist");
  });

  it("exibe companhia unica no singular, linhas ativas e partidas previstas hoje", () => {
    cy.intercept("GET", "**/api/cities/sabara/summary", {
      statusCode: 200,
      body: {
        city: {city_id: 1, city_name: "Sabará", slug: "sabara"},
        reference_date: "2027-01-01",
        timezone: "America/Sao_Paulo",
        active_lines_count: 41,
        operating_lines_today_count: 22,
        scheduled_departures_today_count: 287,
        companies: [
          {
            company_id: 4,
            company_name: "Secretaria de Estado de Infraestrutura, Mobilidade e Parcerias",
            active_lines_count: 41,
          },
        ],
      },
    }).as("getCitySummarySingle");

    mountCityInfoHeader();

    cy.wait("@getCitySummarySingle");
    cy.contains("As linhas ativas na cidade são operadas pela companhia").should("be.visible");
    cy.get('a[href="/company/4"]')
      .should("be.visible")
      .and("contain", "Secretaria de Estado de Infraestrutura, Mobilidade e Parcerias");
    cy.contains("Vinscol").should("not.exist");
    cy.contains("41 linhas ativas no momento").should("be.visible");
    cy.contains("287 partidas previstas para hoje").should("be.visible");
  });

  it("exibe multiplas companhias com separadores corretos e formatacao numerica", () => {
    cy.intercept("GET", "**/api/cities/sabara/summary", {
      statusCode: 200,
      body: {
        city: {city_id: 1, city_name: "Sabará", slug: "sabara"},
        reference_date: "2027-03-10",
        timezone: "America/Sao_Paulo",
        active_lines_count: 52,
        operating_lines_today_count: 50,
        scheduled_departures_today_count: 1250,
        companies: [
          {
            company_id: 4,
            company_name: "Secretaria de Estado de Infraestrutura, Mobilidade e Parcerias",
            active_lines_count: 30,
          },
          {
            company_id: 5,
            company_name: "TCS - Transporte Coletivo Suplementar",
            active_lines_count: 16,
          },
          {
            company_id: 6,
            company_name: "Consórcio Leste",
            active_lines_count: 6,
          },
        ],
      },
    }).as("getCitySummaryMultiple");

    mountCityInfoHeader();

    cy.wait("@getCitySummaryMultiple");
    cy.contains(
      "As linhas ativas na cidade são operadas pelas companhias Secretaria de Estado de Infraestrutura, Mobilidade e Parcerias, TCS - Transporte Coletivo Suplementar e Consórcio Leste."
    ).should("be.visible");
    cy.get('a[href="/company/4"]').should("be.visible");
    cy.get('a[href="/company/5"]').should("be.visible");
    cy.get('a[href="/company/6"]').should("be.visible");
    cy.contains("52 linhas ativas no momento").should("be.visible");
    cy.contains("1.250 partidas previstas para hoje").should("be.visible");
  });

  it("trata corretamente o estado sem linhas ativas, sem companhias e sem partidas", () => {
    cy.intercept("GET", "**/api/cities/sabara/summary", {
      statusCode: 200,
      body: {
        city: {city_id: 1, city_name: "Sabará", slug: "sabara"},
        reference_date: "2027-01-01",
        timezone: "America/Sao_Paulo",
        active_lines_count: 0,
        operating_lines_today_count: 0,
        scheduled_departures_today_count: 0,
        companies: [],
      },
    }).as("getCitySummaryEmpty");

    mountCityInfoHeader();

    cy.wait("@getCitySummaryEmpty");
    cy.contains("No momento, não há companhias com linhas ativas cadastradas na cidade.").should("be.visible");
    cy.contains("Nenhuma linha ativa no momento").should("be.visible");
    cy.contains("Nenhuma partida prevista para hoje").should("be.visible");
  });

  it("exibe mensagem de fallback em caso de erro na API", () => {
    cy.intercept("GET", "**/api/cities/sabara/summary", {
      statusCode: 500,
      body: {error: "Erro interno"},
    }).as("getCitySummaryError");

    mountCityInfoHeader();

    cy.wait("@getCitySummaryError");
    cy.contains("Não foi possível carregar o resumo operacional da cidade no momento.").should("be.visible");
    cy.contains("Vinscol").should("not.exist");
  });
});
