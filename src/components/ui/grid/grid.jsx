import PropTypes from "prop-types";
import "@/components/ui/grid/grid.css";

function Grid({className, children, variant}) {
  const gridClassName = (
    (className ? `grid ${className !== "main" ? className : ""}` : "grid") +
    (variant ? ` ${variant}` : "")
  ).trim();

  return (
    <div className={gridClassName}>
      {children}
    </div>
  );
}

Grid.propTypes = {
  className: PropTypes.string,
  variant: PropTypes.string,
  children: PropTypes.node,
};

export default Grid;
