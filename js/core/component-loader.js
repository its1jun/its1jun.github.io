// index.html 의 <div data-component="이름"></div> 를 components/이름/ 의 HTML, CSS, JS 로 채운다.
// 이름.js 는 mount(root) 함수를 export 해야 한다. root 는 이름.html 의 첫 번째 요소.
// ※ HTML 조각 맨 끝의 </body> 는 Live Server 가 자동 새로고침 코드를 끼워 넣을 자리다.
import { COMPONENT_ROOT } from "../config.js";
import { NAME_PATTERN, loadStyle, loadHtml, loadModule } from "./loader.js";

async function loadComponent(slot) {
  const name = slot.dataset.component;
  if (!NAME_PATTERN.test(name)) throw new Error("Invalid component name: " + name);

  const base = `${COMPONENT_ROOT}/${name}/${name}`;
  const [, fragment] = await Promise.all([loadStyle(base + ".css"), loadHtml(base + ".html")]);
  const root = fragment.firstElementChild;
  slot.replaceWith(fragment);

  const module = await loadModule(base + ".js");
  module.mount(root);
}

// 서로 기다리지 않고 불러온다. 하나가 실패해도 나머지는 계속 진행한다.
export function loadComponents() {
  document.querySelectorAll("[data-component]").forEach((slot) => {
    loadComponent(slot).catch((err) => console.error("[component-loader]", err));
  });
}
