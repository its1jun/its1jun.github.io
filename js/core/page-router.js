// 주소의 #이름 에 맞는 페이지를 <main id="page-view"> 에 보여준다.
// index.html 은 다시 불러오지 않으므로 음악 플레이어와 배경은 그대로 유지된다.
//
// 페이지 전용 JS 는 mount(root) 를 export 한다.
// 타이머, window/document 이벤트를 만들었다면 정리 함수를 return 한다. (페이지를 떠날 때 호출됨)
import { PAGE_ROOT, DEFAULT_PAGE, PAGES } from "../config.js";
import { loadStyle, loadHtml, loadModule } from "./loader.js";

let requestId = 0;       // 빠르게 연속으로 이동할 때 옛 요청을 버리는 용도
let currentStyle = null;
let currentCleanup = null;

function getPageName() {
  const name = location.hash.slice(1);
  return Object.hasOwn(PAGES, name) ? name : DEFAULT_PAGE;   // 등록되지 않은 이름은 기본 페이지
}

async function showPage(view) {
  const id = ++requestId;
  const name = getPageName();
  const page = PAGES[name];
  const base = `${PAGE_ROOT}/${name}/${name}`;

  if (location.hash && location.hash.slice(1) !== name) {
    history.replaceState(null, "", location.pathname + location.search);
  }

  let style = null;
  try {
    const [fragment, module, link] = await Promise.all([
      loadHtml(base + ".html"),
      page.js ? loadModule(base + ".js") : null,
      page.css ? loadStyle(base + ".css").then((el) => (style = el)) : null,
    ]);
    if (id !== requestId) { link?.remove(); return; }

    currentCleanup?.();
    currentCleanup = null;
    view.replaceChildren(fragment);
    currentStyle?.remove();
    currentStyle = link;
    document.title = page.title;
    window.scrollTo(0, 0);
    currentCleanup = module?.mount(view) ?? null;
  } catch (err) {
    if (style !== currentStyle) style?.remove();
    console.error("[page-router]", err);
  }
}

export function startRouter(view) {
  window.addEventListener("hashchange", () => showPage(view));
  showPage(view);
}
