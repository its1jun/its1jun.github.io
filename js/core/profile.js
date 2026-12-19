// data/profile.json 을 한 번만 불러와서(홈 페이지와 메뉴가 같이 사용) 화면에 채워 넣는다.
//
// HTML 쪽 표시 방법
//   data-field="키"            그 요소의 글씨를 profile.json 의 값으로 바꾼다.
//     data-prefix / data-suffix  값 앞/뒤에 붙일 글씨      예) data-prefix="@"
//     data-attr="alt"            글씨 대신 그 속성(alt 등)에 넣는다
//     data-fallback="다른키"     값이 비어 있으면 대신 그 키의 값을 쓴다
//   data-link="이름"           그 <a> 의 주소(href)를 links.이름.url 로 바꾼다.
//   data-link-label="이름"     그 요소의 글씨를 links.이름.label 로 바꾼다.
// 값이 비어 있거나 "Uncertain" 이면 HTML 에 적힌 기본 글씨를 그대로 둔다.
const PROFILE_URL = "data/profile.json";

let cached = null;

export function loadProfile() {
  if (!cached) {
    cached = fetch(PROFILE_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load " + PROFILE_URL);
        return res.json();
      })
      .catch((err) => {
        cached = null;   // 다음에 다시 시도할 수 있게 비움
        throw err;
      });
  }
  return cached;
}

// 쓸 수 있는 값인지: 비어 있거나 "Uncertain" 이면 쓰지 않는다.
function usable(value) {
  const text = String(value ?? "").trim();
  return text && text.toLowerCase() !== "uncertain" ? text : "";
}

export function applyProfile(root, data) {
  root.querySelectorAll("[data-field]").forEach((el) => {
    const value = usable(data[el.dataset.field]) || usable(data[el.dataset.fallback]);
    if (!value) return;
    const text = (el.dataset.prefix || "") + value + (el.dataset.suffix || "");
    if (el.dataset.attr) el.setAttribute(el.dataset.attr, text);
    else el.textContent = text;              // textContent 로 넣어 특수문자가 있어도 안전
    el.classList.remove("uncertain");        // 채워진 값은 회색 이탤릭 표시를 해제
  });

  root.querySelectorAll("[data-link]").forEach((el) => {
    const url = usable(data.links?.[el.dataset.link]?.url);
    if (/^https?:\/\//i.test(url)) el.href = url;   // http(s) 주소만 허용
  });

  root.querySelectorAll("[data-link-label]").forEach((el) => {
    const label = usable(data.links?.[el.dataset.linkLabel]?.label);
    if (label) el.textContent = label;
  });
}
