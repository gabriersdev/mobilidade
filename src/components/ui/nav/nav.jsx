import moment from "moment";
import {Badge, Container, Nav as BootstrapNav, Navbar} from "react-bootstrap";
import {Link} from "react-router-dom";

import InstallPWAButton from "@/components/install-PWA-button/install-PWA-button.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import {NAV_BREAKPOINTS, TIMING} from "@/resources/constants.js";
import {dateConfigs, elementIdsPageBus, navLinks, navLinksPageBus} from "@/resources/resources.js";
import BarInfo from "./bar-info.jsx";
import FormNav from "./form-nav.jsx";
import NavSabaraClock from "./nav-sabara-clock.jsx";
import NavScrollspy from "./nav-scrollspy.jsx";
import {useNavState} from "./use-nav-state.js";
import "./nav.css";

moment.locale(dateConfigs.lang);

function Nav() {
  const {width, isInLinePage, isInBusPage, sabaraTime, expanded, setExpanded, navbarRef} = useNavState();
  const closeNav = () => setExpanded(false);
  const isScrollspyPage = isInLinePage || isInBusPage;

  return (
    <>
      <AnimatedComponents>
        <BarInfo/>
      </AnimatedComponents>

      <div ref={navbarRef} className={width > NAV_BREAKPOINTS.STICKY_DESKTOP ? "position-sticky top-0" : ""} style={{zIndex: width > NAV_BREAKPOINTS.MOBILE ? 200 : 100}}>
        <AnimatedComponents>
          <Navbar expand="lg" className={`bg-body-tertiary border-bottom ${width > NAV_BREAKPOINTS.MOBILE ? "position-sticky top-0" : ""}`} expanded={expanded} onToggle={setExpanded}>
            <Container className="my-1 d-flex align-items-start justify-content-between flex-md-column align-items-xl-center flex-xl-row w-100 flex-wrap">
              <div className="d-flex align-items-center justify-content-between gap-1 flex-row w-100 flex-wrap">
                <Navbar.Brand as={Link} to="./" onClick={closeNav} className="text-body-secondary me-5 d-flex justify-content-center align-items-center flex-wrap">
                  <img src="/images/logo-transparent.png" alt="Logo Mobilidade" className="me-2" style={{height: "3rem"}}/>
                  <div style={{fontFamily: "'Inter', 'Inter Tight', sans-serif"}} className="d-flex flex-column">
                    <span className="text-primary d-block">Mobilidade</span>
                    <span className="text-primary-emphasis text-small d-none d-sm-inline-block">Transporte Público em Sabará-MG</span>
                    <span className="text-primary-emphasis text-small d-inline-block d-sm-none">em Sabará-MG</span>
                  </div>
                </Navbar.Brand>

                <div className="d-none d-lg-block"><FormNav/></div>
                <Navbar.Toggle aria-controls="basic-navbar-nav" className="mt-3 mt-sm-0 p-0 me-2 mb-2 border-0 rounded-0" style={{boxShadow: "none"}}/>
              </div>

              <Navbar.Collapse id="basic-navbar-nav">
                <BootstrapNav
                  className={`me-auto w-100 d-flex ${width > NAV_BREAKPOINTS.STICKY_DESKTOP ? "align-items-center" : "flex-column align-items-start justify-content-end my-3"}`}
                >
                  {navLinks.filter((n) => !n.showOnlyFooter).map((link) => (
                    <BootstrapNav.Link
                      as={Link}
                      className={`text-primary-emphasis ${link.mobileOnly ? "d-inline-block d-lg-none" : ""}`}
                      to={link.path}
                      onClick={closeNav}
                      key={link.name}
                    >
                      {link.isLive ? (
                        <div className="d-flex align-items-center flex-wrap">
                          {moment().diff(moment(TIMING.LIVE_NEW_TAG_LIMIT), "minutes") < 0 && (
                            <Badge className="rounded-pill me-2 text-uppercase fw-bold" style={{paddingBottom: "4.25px", paddingTop: "4.25px"}}>Novo</Badge>
                          )}
                          <div className="live-indicator me-1">
                            <div className="live-dot"></div>
                          </div>
                          <span className="text-danger-emphasis">{link.name}</span>
                        </div>
                      ) : link.name}

                      {link.newTagLimit && (
                        <Badge className="rounded-pill text-uppercase fw-bold ms-1">
                          {moment().diff(moment(link.newTagLimit), "seconds") < 0 && <>Novo</>}
                        </Badge>
                      )}
                    </BootstrapNav.Link>
                  ))}

                  <NavSabaraClock sabaraTime={sabaraTime} width={width} onNavigate={closeNav}/>

                  <div className="ms-2"><InstallPWAButton onClick={closeNav}/></div>
                  {isScrollspyPage && width > NAV_BREAKPOINTS.MOBILE && (
                    <div className={width > NAV_BREAKPOINTS.DESKTOP_NAV ? "d-flex flex-wrap justify-content-end flex-grow-1" : ""} id="nav-scrollspy">
                      {isInLinePage && <NavScrollspy closeNav={closeNav}/>}
                      {isInBusPage && <NavScrollspy closeNav={closeNav} navLinks={navLinksPageBus} elementIds={elementIdsPageBus}/>}
                    </div>
                  )}
                </BootstrapNav>
              </Navbar.Collapse>
            </Container>
          </Navbar>
        </AnimatedComponents>
      </div>

      {isScrollspyPage && width < NAV_BREAKPOINTS.MOBILE && (
        <div className="position-sticky top-0" style={{zIndex: 200}}>
          <AnimatedComponents>
            <div className="bg-body-tertiary border-bottom py-2">
              <div className="container d-flex align-items-center justify-content-center gap-3 flex-wrap" id="nav-scrollspy">
                {isInLinePage && <NavScrollspy/>}
                {isInBusPage && <NavScrollspy navLinks={navLinksPageBus} elementIds={elementIdsPageBus}/>}
              </div>
            </div>
          </AnimatedComponents>
        </div>
      )}
    </>
  );
}

export default Nav;
