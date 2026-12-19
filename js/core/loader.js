// 컴포넌트와 페이지가 함께 쓰는 불러오기 함수.
// 경로는 모두 index.html 기준이다.

export const NAME_PATTERN = /^[a-z0-9_-]+$/;

export const resolveUrl = (path) => new URL(path, document.baseURI).href;

// CSS 를 <head> 에 연결하고 다 불러올 때까지 기다린다. 만든 <link> 를 돌려준다.
export function loadStyle(path) {
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = path;
    link.onload = () => resolve(link);
    link.onerror = () => { link.remove(); reject(new Error("Failed to load " + path)); };
    document.head.appendChild(link);
  });
}

// HTML 조각을 읽어 DOM 조각(DocumentFragment)으로 돌려준다.
export async function loadHtml(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error("Failed to load " + path);
  const template = document.createElement("template");
  template.innerHTML = await res.text();
  return template.content;
}

// JS 모듈을 불러온다.
export const loadModule = (path) => import(resolveUrl(path));
