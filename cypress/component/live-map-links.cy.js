import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import LiveMapLinks from "@/components/ui/footer/components/live-map-links.jsx";
import Footer from "@/components/ui/footer/footer.jsx";
import CaptchaVerifier from "@/components/captcha-verifier/captcha-verifier.jsx";
import {CaptchaContext} from "@/components/captcha-verifier/captcha-context-obj.js";
import {ThemeProvider} from "@/components/ui/theme-context/theme-context.jsx";
import {clearLinesCache} from "@/hooks/use-lines.js";

function mountWithProviders(element, {isVerified = false} = {}) {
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
        createElement(MemoryRouter, null, element)
      )
    )
  );
}

describe("LiveMapLinks no Footer e CaptchaVerifier", () => {
  beforeEach(() => {
    clearLinesCache();
    cy.intercept("GET", "/register.build.json", {
      statusCode: 200,
      body: {version: "1.46.0", cacheVersion: "V43", datetimeCreate: null},
    });
  });

  it("ordena links por numero da linha, ignora URLs vazias e abre em nova aba", () => {
    const sampleMaps = {
      "12": ["4999", "https://editor.mobilibus.com/web/bus2you/1sb79#hf58"],
      "41": ["4989", ""],
      "28": ["4600", "https://editor.mobilibus.com/web/bus2you/1sb79#hf0v"],
      "29": ["4610", "https://editor.mobilibus.com/web/bus2you/1sb79#hf10"],
      "42": ["4990", ""],
    };

    mountWithProviders(createElement(LiveMapLinks, {maps: sampleMaps, useSeeMore: false}));

    cy.contains("p", "Mapas offline").should("be.visible");

    cy.get("a").then(($links) => {
      const labels = [...$links].map((el) => el.textContent.trim());
      expect(labels).to.deep.equal(["N.º 4600", "N.º 4610", "N.º 4999"]);
    });

    cy.contains("a", "N.º 4600")
      .should("have.attr", "href", "https://editor.mobilibus.com/web/bus2you/1sb79#hf0v")
      .and("have.attr", "target", "_blank")
      .and("have.attr", "rel", "noopener noreferrer");

    cy.contains("a", "N.º 4600")
      .find(".badge")
      .should("have.class", "bg-primary")
      .and("have.class", "rounded-pill");

    cy.contains("N.º 4989").should("not.exist");
    cy.contains("N.º 4990").should("not.exist");
  });

  it("nao renderiza nada quando nao ha URLs validas", () => {
    mountWithProviders(
      createElement(LiveMapLinks, {
        maps: {
          "41": ["4989", ""],
          "42": ["4990", ""],
        },
      })
    );

    cy.contains("Mapas offline").should("not.exist");
    cy.get("section").should("not.exist");
  });

  it("recolhe com SeeMore em telas estreitas no footer normal e expande ao clicar em Ver mais", () => {
    cy.viewport(320, 700);
    mountWithProviders(createElement(LiveMapLinks));

    cy.contains("button", "Ver mais").should("be.visible").click();
    cy.contains("button", "Ver menos").should("be.visible");
  });

  it("exibe Mapas offline no Footer normal antes de Navegue por mesmo sem captcha verificado", () => {
    cy.viewport(1280, 900);
    mountWithProviders(createElement(Footer), {isVerified: false});

    cy.get("footer section").then(($sections) => {
      const titles = [...$sections].map((section) => section.querySelector("p")?.textContent?.trim());
      expect(titles).to.deep.equal(["Linhas em Sabará", "Mapas offline", "Navegue por"]);
    });

    cy.contains("Complete a verificação de segurança para listar as linhas.").should("be.visible");
    cy.get("footer section").eq(1).within(() => {
      cy.contains("p", "Mapas offline").should("be.visible");
      cy.get("a").first().should("contain.text", "N.º 4600");
      cy.get("a").last().should("contain.text", "N.º 4999");
      cy.contains("N.º 4989").should("not.exist");
      cy.contains("N.º 4990").should("not.exist");
    });
  });

  it("mantem Mapas offline antes de Navegue por no Footer normal com captcha verificado", () => {
    cy.viewport(1280, 900);
    cy.intercept("GET", "**/api/lines/", {
      statusCode: 200,
      body: [
        {line_id: 28, line_number: "4600", line_name: "Sabará / BH", active: 1},
        {line_id: 19, line_number: "4988", line_name: "Sabará / BH", active: 1},
      ],
    }).as("getAllLines");

    mountWithProviders(createElement(Footer), {isVerified: true});
    cy.wait("@getAllLines");

    cy.get("footer section").then(($sections) => {
      const titles = [...$sections].map((section) => section.querySelector("p")?.textContent?.trim());
      expect(titles).to.deep.equal(["Linhas em Sabará", "Mapas offline", "Navegue por"]);
    });

    cy.get("footer section").eq(0).should("contain.text", "N.º 4600");
    cy.get("footer section").eq(1).should("contain.text", "N.º 4600");
  });

  it("reaproveita LiveMapLinks no CaptchaVerifier com ordenacao crescente e sem SeeMore", () => {
    cy.viewport(320, 700);
    mountWithProviders(createElement(CaptchaVerifier), {isVerified: false});

    cy.contains("span", "Mapas offline")
      .closest("section")
      .within(() => {
        cy.get("a").first().should("contain.text", "N.º 4600");
        cy.get("a").last().should("contain.text", "N.º 4999");
        cy.contains("N.º 4989").should("not.exist");
        cy.contains("N.º 4990").should("not.exist");
        cy.contains("button", "Ver mais").should("not.exist");
      });
  });
});
