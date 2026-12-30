import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import BarInfo from "@/components/ui/nav/bar-info.jsx";

function mountBarInfo(items) {
  cy.mount(
    createElement(
      MemoryRouter,
      null,
      createElement(BarInfo, {items})
    )
  );
}

const activeWindow = {
  init: "2020-01-01T00:00:00-03:00",
  finish: "2099-12-31T23:59:59-03:00",
};

describe("BarInfo", () => {
  it("renderiza aviso da categoria info com estilos, icone e link corretos", () => {
    mountBarInfo([
      {
        title: "Cartão ÓTIMO no transporte municipal",
        message: "Passa a ser aceito a partir de 4 de janeiro.",
        link: "/news/20",
        variant: "info",
        ...activeWindow,
      },
    ]);

    cy.get('[data-bar-info-variant="info"]')
      .should("be.visible")
      .and("have.class", "bg-info-subtle")
      .and("have.class", "border-info-subtle");
    cy.get("summary").should("have.class", "text-info-emphasis");
    cy.get("summary i.bi-info-circle-fill").should("exist");
    cy.get('a[href="/news/20"]').should("exist");
    cy.contains("Cartão ÓTIMO no transporte municipal").should("be.visible");
  });

  it("renderiza todas as categorias disponiveis (warning, primary, success, secondary, danger)", () => {
    const cases = [
      {variant: "warning", bg: "bg-warning-subtle", icon: "bi-exclamation-circle-fill"},
      {variant: "primary", bg: "bg-primary-subtle", icon: "bi-megaphone-fill"},
      {variant: "success", bg: "bg-success-subtle", icon: "bi-check-circle-fill"},
      {variant: "secondary", bg: "bg-secondary-subtle", icon: "bi-bell-fill"},
      {variant: "danger", bg: "bg-danger-subtle", icon: "bi-exclamation-triangle-fill"},
    ];

    mountBarInfo(
      cases.map((item) => ({
        title: `Aviso ${item.variant}`,
        message: `Mensagem ${item.variant}`,
        variant: item.variant,
        ...activeWindow,
      }))
    );

    cases.forEach((item) => {
      cy.get(`[data-bar-info-variant="${item.variant}"]`)
        .should("have.class", item.bg)
        .find(`i.${item.icon}`)
        .should("exist");
    });
  });

  it("usa danger como fallback quando variant nao e informado ou e invalido", () => {
    mountBarInfo([
      {
        title: "Aviso sem categoria",
        message: "Deve usar danger por padrão.",
        ...activeWindow,
      },
      {
        title: "Aviso categoria invalida",
        message: "Também deve usar danger.",
        variant: "invalida",
        ...activeWindow,
      },
    ]);

    cy.get('[data-bar-info-variant="danger"]').should("have.length", 2);
    cy.get('[data-bar-info-variant="danger"]').first().should("have.class", "bg-danger-subtle");
  });

  it("nao renderiza avisos expirados ou futuros", () => {
    mountBarInfo([
      {
        title: "Aviso expirado",
        message: "Já venceu.",
        variant: "info",
        init: "2020-01-01T00:00:00-03:00",
        finish: "2020-01-02T00:00:00-03:00",
      },
      {
        title: "Aviso futuro",
        message: "Ainda não começou.",
        variant: "success",
        init: "2099-01-01T00:00:00-03:00",
        finish: "2099-01-02T00:00:00-03:00",
      },
    ]);

    cy.get("[data-bar-info-variant]").should("not.exist");
  });
});
