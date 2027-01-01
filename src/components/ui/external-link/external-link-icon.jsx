import PropTypes from "prop-types";

function ExternalLinkIcon({size = 16, fill = "currentColor", style, className}) {
  const dimension = typeof size === "number" ? `${size}px` : size;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height={dimension}
      viewBox="0 -960 960 960"
      width={dimension}
      fill={fill}
      style={style}
      className={className}
      aria-hidden="true"
    >
      <path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T760-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z"/>
    </svg>
  );
}

ExternalLinkIcon.propTypes = {
  size: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  fill: PropTypes.string,
  style: PropTypes.object,
  className: PropTypes.string,
};

export default ExternalLinkIcon;
