import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import AppRouter from "@/app-router.jsx";
import {CaptchaContext} from "@/components/captcha-verifier/captcha-context-obj.js";
import {ThemeProvider} from "@/components/ui/theme-context/theme-context.jsx";
import {BreadcrumbProvider} from "@/components/breadcrumb-app/breadcrumb-provider.jsx";

function mountAppRouter({initialEntries = ["/development"], isVerified = false} = {}) {
  const captchaValue = {
    isVerified,
    verifyToken: cy.stub().resolves({success: true, message: "OK"}),
    resetVerification: cy.stub(),
  };

  cy.mount(
    createElement(
      CaptchaContext.Provider,
      {value: captchaValue},
      createElement(
        ThemeProvider,
        null,
        createElement(
          BreadcrumbProvider,
          null,
          createElement(
            MemoryRouter,
            {initialEntries},
            createElement(AppRouter)
          )
        )
      )
    )
  );
}

describe("OpenForAll e navegação sem captcha", () => {
  beforeEach(() => {
    cy.intercept("GET", "/register.build.json", {
      statusCode: 200,
      body: {version: "1.46.0", cacheVersion: "V40", datetimeCreate: null},
    });
  });

  it("permite acessar /development sem captcha e trata componentes dependentes da API", () => {
    const linesRequests = [];
    cy.intercept("GET", "**/api/lines/**", (req) => {
      linesRequests.push(req.url);
      req.reply({statusCode: 401, body: {message: "Unauthorized"}});
    });

    mountAppRouter({initialEntries: ["/development"], isVerified: false});

    cy.contains("h1", "Desenvolvimento").should("be.visible");
    cy.contains("Introdução ao Projeto").should("be.visible");
    cy.contains("Complete a verificação de segurança para consultar as linhas disponíveis.").should("be.visible");
    cy.contains("Complete a verificação de segurança para listar as linhas.").should("be.visible");
    cy.contains("Não foi possível carregar as linhas").should("not.exist");
    cy.wrap(linesRequests).should("have.length", 0);
  });

  it("permite navegar entre /development e /terms-of-service sem captcha", () => {
    mountAppRouter({initialEntries: ["/development"], isVerified: false});

    cy.contains("h1", "Desenvolvimento").should("be.visible");
    cy.contains("a", "Termos de serviços").click();

    cy.contains("h1", "Termos de Serviço").should("be.visible");
    cy.contains("1. Aceitação dos Termos").should("be.visible");
    cy.contains("Complete a verificação de segurança para consultar as linhas disponíveis.").should("be.visible");
  });

  it("exibe o captcha ao navegar para rota protegida e lista dinamicamente as páginas abertas", () => {
    mountAppRouter({initialEntries: ["/development"], isVerified: false});

    cy.contains("a", "Verificar acesso").first().click();

    cy.contains("Complete o desafio para continuar.").should("be.visible");
    cy.contains("Acesso livre").should("be.visible");
    cy.contains("a", "Desenvolvimento").should("have.attr", "href", "/development");
    cy.contains("a", "Manifesto").should("have.attr", "href", "/manifest");
    cy.contains("a", "Notícias").should("have.attr", "href", "/news");
    cy.contains("a", "Termos de Serviço").should("have.attr", "href", "/terms-of-service");
    cy.contains("a", "404").should("not.exist");

    cy.contains("a", "Termos de Serviço").click();
    cy.contains("h1", "Termos de Serviço").should("be.visible");
  });

  it("carrega as linhas normalmente em /development quando a sessão está verificada", () => {
    cy.intercept("GET", "**/api/lines/main", {
      statusCode: 200,
      body: [
        {
          line_id: 33,
          line_number: 4988,
          line_name: "Sabará / Belo Horizonte",
          departure_location: "Sabará",
          destination_location: "Belo Horizonte",
          line_type: "Coletivo",
          fare: 7.5,
        },
      ],
    }).as("getMainLines");

    cy.intercept("GET", "**/api/lines/", {
      statusCode: 200,
      body: [
        {
          line_id: 33,
          line_number: 4988,
          line_name: "Sabará / Belo Horizonte",
        },
      ],
    }).as("getAllLines");

    mountAppRouter({initialEntries: ["/development"], isVerified: true});

    cy.wait("@getMainLines");
    cy.wait("@getAllLines");
    cy.contains("h1", "Desenvolvimento").should("be.visible");
    cy.contains("Complete a verificação de segurança para consultar as linhas disponíveis.").should("not.exist");
    cy.contains("N.º 4988").should("be.visible");
  });
});
