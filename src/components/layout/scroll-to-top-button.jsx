import {Button, Image} from "react-bootstrap";

const ScrollToTopButton = () => (
  <Button
    type="button"
    aria-label="Voltar ao topo"
    onClick={() => window.scrollTo({top: 0, behavior: "smooth"})}
    className="position-fixed rounded-1 z-2 bg-body"
    style={{right: "1rem", bottom: "1rem"}}
  >
    <div className="d-flex flex-wrap align-items-center justify-content-center gap-1">
      <span className="d-none d-sm-inline">Subir</span>
      <Image
        src="/static/mobilidade-blue.png"
        alt=""
        loading="lazy"
        width={20}
        height={20}
        className="object-fit-cover rounded-circle"
      />
      <i className="bi bi-arrow-up-square" aria-hidden="true"></i>
    </div>
  </Button>
);

export default ScrollToTopButton;
