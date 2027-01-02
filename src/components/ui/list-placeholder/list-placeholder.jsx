import PropTypes from "prop-types";
import {Placeholder} from "react-bootstrap";

import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";

function ListPlaceholder({variant = "list"}) {
  if (variant === "history-header") {
    return (
      <AnimatedComponents>
        <Placeholder as="h1" animation="glow"><Placeholder xs={6}/></Placeholder>
        <Placeholder as="h2" animation="glow"><Placeholder xs={4}/></Placeholder>
      </AnimatedComponents>
    );
  }

  return (
    <AnimatedComponents>
      <Placeholder as="div" animation="glow" className="mt-3">
        <Placeholder xs={12} className="mb-2"/>
        <Placeholder xs={10} className="mb-2"/>
        <Placeholder xs={8}/>
      </Placeholder>
    </AnimatedComponents>
  );
}

ListPlaceholder.propTypes = {
  variant: PropTypes.oneOf(["list", "history-header"]),
};

export default ListPlaceholder;
