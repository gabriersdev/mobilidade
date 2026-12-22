import {createElement} from "react";
import {MemoryRouter} from "react-router-dom";
import ListLines from "@/components/line/list-lines.jsx";
import {CaptchaContext} from "@/components/captcha-verifier/captcha-context-obj.js";

function mountListLines(lines) {
  cy.mount(
    createElement(
      MemoryRouter,
      null,
      createElement(
        CaptchaContext.Provider,
        {value: {isVerified: true}},
        createElement(ListLines, {data: lines})
      )
    )
  );
}

describe("ListLines - ordenação de linhas suspensas", () => {
  const sampleLines = [
    {
      line_id: 1,
      line_number: "4600",
      line_name: "Sabará / BH",
      departure_location: "Sabará",
      destination_location: "Belo Horizonte",
      fare: "8.50",
      type: 1,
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
      type: 1,
      company_name: "Viação A",
      active: 2,
    },
  ];

  it("exibe linhas suspensas sempre no final da listagem na ordenacao padrao e ao trocar o filtro de ordenacao", () => {
    cy.viewport(1280, 720);
    mountListLines(sampleLines);

    cy.get("a[href^='/lines/']").then(($links) => {
      const hrefs = [...$links].map((el) => el.getAttribute("href"));
      expect(hrefs).to.deep.equal(["/lines/3", "/lines/2", "/lines/1", "/lines/4"]);
    });

    cy.contains("button", "Ordenar por").click();
    cy.contains(".dropdown-item", "Número decrescente").click();

    cy.get("a[href^='/lines/']").then(($links) => {
      const hrefs = [...$links].map((el) => el.getAttribute("href"));
      expect(hrefs).to.deep.equal(["/lines/2", "/lines/3", "/lines/4", "/lines/1"]);
    });
  });
});
