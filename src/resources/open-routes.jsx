import {Development, Manifest, News, NotFound, TermsOfService} from "@/pages/index.d.ts";

export const openRoutes = [
  {path: "*", element: <NotFound/>},
  {path: "/404", element: <NotFound/>},
  {path: "/development", element: <Development/>},
  {path: "/manifest", element: <Manifest/>},
  {path: "/news/:id?", element: <News/>},
  {path: "/terms-of-service", element: <TermsOfService/>},
];
