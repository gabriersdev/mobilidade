import {useLocation} from "react-router-dom";
import {Placeholder} from "react-bootstrap";

import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";
import {labelMap} from "@/resources/resources.js";

const useBreadcrumb = bcAll.useBreadcrumb;

const LABEL_MAP = Object.assign({}, {...labelMap});

function getLabel(path, url, customLabels) {
  if (customLabels[url]) return customLabels[url];
  if (customLabels[path]) return customLabels[path];
  if (LABEL_MAP[path.toLowerCase()]) return LABEL_MAP[path.toLowerCase()];
  if (path.match(/^\d+$/)) {
    return (
      <Placeholder as="span" animation="glow" className="d-inline-block" style={{width: "80px"}}>
        <Placeholder xs={12}/>
      </Placeholder>
    );
  }
  return <p className="text-capitalize d-inline">{path}</p>;
}

export function useBreadcrumbItems() {
  const location = useLocation();
  const {labels} = useBreadcrumb();

  const segments = location.pathname.split("/").filter(Boolean);

  return [
    {
      path: "../",
      url: "/",
      label: "Mobilidade",
    },
    ...segments.map((segment, index) => {
      const url = `/${segments.slice(0, index + 1).join("/")}`;
      return {
        path: segment,
        url,
        label: getLabel(segment, url, labels),
      };
    }),
  ];
}
