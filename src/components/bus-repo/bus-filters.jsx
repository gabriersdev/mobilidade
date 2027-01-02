import {useRef, useState} from "react";
import {Button, Col, Form, OverlayTrigger, Popover, PopoverBody, PopoverHeader, Row} from "react-bootstrap";

import GenericCombobox from "@/components/ui/combo-box/combo-box.jsx";
import BusFilterControls from "./bus-filter-controls.jsx";
import {parseFilterValue, readBusSearchHistory, saveBusSearchTerm} from "./bus-filters-options.js";

export default function BusFilters({filters, onChange}) {
  const [searchHistory, setSearchHistory] = useState(readBusSearchHistory);
  const [localSearchQuery, setLocalSearchQuery] = useState(filters.searchQuery || "");
  const popoverFlagsExplanationRef = useRef(null);

  function handleFilterChange(name, value) {
    onChange({
      ...filters,
      [name]: parseFilterValue(value),
    });
  }

  function handleSubmit(e) {
    if (e) e.preventDefault();

    const query = localSearchQuery.trim();
    if (query) {
      setSearchHistory(saveBusSearchTerm(query));
    }

    onChange({
      ...filters,
      searchQuery: query,
    });
  }

  function handleSelectedItemChange(item) {
    const val = item ? item.name : "";
    setLocalSearchQuery(val);
    onChange({
      ...filters,
      searchQuery: val,
    });
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="border-0 mb-4 p-0">
      <div>
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Group controlId="searchQuery" className="w-100">
                <div className="input-group d-flex align-items-center">
                  <GenericCombobox
                    items={searchHistory}
                    itemToString={(item) => (item ? item.name : "")}
                    onSelectedItemChange={handleSelectedItemChange}
                    onInputValueChange={setLocalSearchQuery}
                    label=""
                    placeholder="Pesquise pelo o que quiser"
                    required={false}
                    onKeyDown={handleKeyDown}
                    initialValue={localSearchQuery}
                  />
                  <Button variant="default" className="border text-body-tertiary d-none d-md-block" type="submit" aria-label="Pesquisar">
                    <i className="bi bi-search" aria-hidden="true"></i>
                  </Button>
                </div>
                <Button variant="secondary" className="mt-2 w-100 rounded-0 d-md-none" type="submit" aria-label="Pesquisar">
                  <i className="bi bi-search" aria-hidden="true"></i>
                </Button>
              </Form.Group>

              <div className="mb-0 mt-1 line-clamp-1 d-flex">
                <OverlayTrigger
                  trigger="click"
                  overlay={
                    <Popover id="flags-explanation-popover" ref={popoverFlagsExplanationRef}>
                      <PopoverHeader className="fw-medium">
                        Flags de pesquisa
                      </PopoverHeader>
                      <PopoverBody className="text-small">
                        A flag <span className="fs-inherit">&quot;ano: 2016&quot;</span> retorna veículos com ano de fabricação ou modelo 2016. A flag <span className="fs-inherit">&quot;chassi: OF-1619L&quot;</span> pesquisa especificamente por modelos de chassi. Você pode combinar as flags com texto livre para refinar a busca.
                      </PopoverBody>
                    </Popover>
                  }
                >
                  <p className="text-small text-warning mb-0">
                    <i className="bi bi-lightbulb" aria-hidden="true"></i> <span className="text-decoration-underline">Use flags para pesquisar.</span>
                  </p>
                </OverlayTrigger>
              </div>
            </Col>

            <BusFilterControls filters={filters} onFilterChange={handleFilterChange}/>
          </Row>
        </Form>
      </div>
    </div>
  );
}
