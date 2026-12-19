// 사이트 시작점
import { loadComponents } from "./core/component-loader.js";
import { startRouter } from "./core/page-router.js";

loadComponents();
startRouter(document.getElementById("page-view"));
