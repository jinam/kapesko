import { createRoot, hydrateRoot } from "react-dom/client";
import { Homepage } from "./Homepage";
import { homes } from "./home";
import "./index.css";

const root = document.getElementById("root")!;
const path = location.pathname.replace(/\/?(index\.html)?$/, "/");
const home = homes.find((page) => page.path === path) ?? homes[0];
const app = <Homepage home={home} />;

if (import.meta.env.DEV) {
  document.documentElement.lang = home.lang;
  document.title = home.title;
  createRoot(root).render(app);
} else {
  hydrateRoot(root, app);
}
