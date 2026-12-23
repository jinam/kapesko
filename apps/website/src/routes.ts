import { paths } from "@kapesko/utils";
import { Homepage } from "./pages/Homepage";
import { Privacy } from "./pages/Privacy";

export const pages = [
  { path: paths.home, title: "website:homepage.title", Component: Homepage },
  { path: paths.privacy, title: "website:privacy.title", Component: Privacy },
] as const;
