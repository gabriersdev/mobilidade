import {labelMap} from "@/resources/resources.js";

const HIDDEN_PATHS = new Set(["*", "/404"]);

export function getOpenRouteLinks(routes = []) {
  const seenPaths = new Set();

  return routes.reduce((acc, route) => {
    if (!route?.path || route.hideInCaptcha || HIDDEN_PATHS.has(route.path)) {
      return acc;
    }

    // Remove parâmetros opcionais ao final da rota (ex: "/news/:id?" -> "/news")
    const cleanPath = route.path.replace(/\/:[^/]+\?$/g, "") || "/";

    // Ignora rotas com parâmetros obrigatórios ou curingas
    if (cleanPath.includes(":") || cleanPath.includes("*") || seenPaths.has(cleanPath)) {
      return acc;
    }

    seenPaths.add(cleanPath);

    const segment = cleanPath.replace(/^\/+/, "").split("/")[0]?.toLowerCase() || "";
    const fallbackLabel = segment
      ? segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ")
      : "Início";

    acc.push({
      path: cleanPath,
      label: route.label || labelMap[segment] || fallbackLabel,
    });

    return acc;
  }, []);
}
