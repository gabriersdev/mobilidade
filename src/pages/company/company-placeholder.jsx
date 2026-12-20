import {Placeholder} from "react-bootstrap";

const LINE_BADGE_PLACEHOLDERS = [0, 1, 2, 3, 4, 5, 6, 7];

function CompanyPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Carregando informações da companhia">
      <Placeholder as="div" animation="glow" className="mb-3">
        <Placeholder className="rounded-1 d-block" style={{width: "100px", height: "50px"}}/>
      </Placeholder>

      <Placeholder as="div" animation="glow">
        <Placeholder className="rounded-1" style={{width: "85px"}}/>
      </Placeholder>

      <Placeholder as="div" animation="glow" className="fs-3 mt-1">
        <Placeholder xs={8} md={5} className="rounded-1"/>
      </Placeholder>

      <Placeholder as="div" animation="glow" className="d-flex flex-wrap gap-2 mt-2">
        <Placeholder className="rounded-pill" style={{width: "88px", height: "22px"}}/>
        <Placeholder className="rounded-pill" style={{width: "96px", height: "22px"}}/>
      </Placeholder>

      <section className="d-flex gap-4 gap-md-5 mt-5 flex-column">
        <Placeholder as="div" animation="glow" className="d-flex flex-column gap-2">
          <Placeholder className="rounded-1" style={{width: "56px"}}/>
          <Placeholder xs={12} md={10} className="rounded-1"/>
          <Placeholder xs={9} md={7} className="rounded-1"/>
        </Placeholder>

        <Placeholder as="div" animation="glow" className="d-flex flex-column gap-2">
          <Placeholder className="rounded-1" style={{width: "70px"}}/>
          <Placeholder xs={8} md={5} className="rounded-1"/>
        </Placeholder>

        <Placeholder as="div" animation="glow" className="d-flex flex-column gap-2">
          <Placeholder className="rounded-1" style={{width: "150px"}}/>
          <Placeholder xs={6} md={3} className="rounded-1"/>
        </Placeholder>

        <Placeholder as="div" animation="glow" className="d-flex flex-column gap-2">
          <Placeholder className="rounded-1" style={{width: "96px"}}/>
          <Placeholder xs={7} md={4} className="rounded-1"/>
        </Placeholder>

        <Placeholder as="div" animation="glow" className="d-flex flex-column gap-2">
          <Placeholder className="rounded-1" style={{width: "56px"}}/>
          <div className="d-flex flex-wrap gap-2">
            {LINE_BADGE_PLACEHOLDERS.map((item) => (
              <Placeholder
                key={item}
                className="rounded-pill"
                style={{width: "72px", height: "24px"}}
              />
            ))}
          </div>
        </Placeholder>
      </section>
    </div>
  );
}

export default CompanyPlaceholder;
