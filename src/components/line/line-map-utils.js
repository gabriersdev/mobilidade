const STATIC_MAP_QUERY_PARAMS =
  "scaleControl=true&miniMapControl=false&zoomControl=true&editMode=disabled&moreControl=true&searchControl=null&tilelayersControl=null&embedControl=null&datalayersControl=true&onLoadPanel=none&captionBar=false&captionMenus=true";

export function buildStaticMapFrameUrl(staticMapLink) {
  if (typeof staticMapLink !== "string") return null;

  const trimmed = staticMapLink.trim();
  if (!trimmed || trimmed === "-") return null;

  const [baseUrl] = trimmed.split("#");
  const separator = baseUrl.includes("?") ? "&" : "?";

  return `${baseUrl}${separator}${STATIC_MAP_QUERY_PARAMS}#12.32`;
}
