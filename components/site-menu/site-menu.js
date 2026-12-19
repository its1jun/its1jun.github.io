// 사이트 메뉴 열기/닫기. 링크 주소는 data/profile.json 에서 가져온다.
import { loadProfile, applyProfile } from "../../js/core/profile.js";

// 사이트 메뉴 열기/닫기. 열림 상태는 패널의 ".visible" 클래스로만 판단한다.
export function mount(root) {
  const toggleBtn = root.querySelector("#site-menu-toggle");
  const panel = root.querySelector("#site-menu-panel");

  // 링크 주소를 profile.json 의 값으로 바꾼다. (실패해도 HTML 의 기본 주소로 동작)
  loadProfile().then((data) => applyProfile(root, data)).catch((err) => console.error("[site-menu]", err));

  // ---- 메뉴 열기 / 닫기 ----
  // 패널의 열림 상태는 ".visible" 클래스 유무로만 판단한다. (hidden 속성 사용 금지)
  // 실제 애니메이션은 components/site-menu/site-menu.css 의 transition이 처리하므로 JS는 클래스만 붙였다 뗀다.
  function isOpen() {
    return panel.classList.contains("visible");
  }

  function setOpen(open) {
    panel.classList.toggle("visible", open);                 // true면 추가, false면 제거
    toggleBtn.setAttribute("aria-expanded", String(open));   // 스크린리더용 상태 표시
  }

  toggleBtn.addEventListener("click", () => setOpen(!isOpen()));

  // 메뉴 바깥을 누르거나 Esc를 누르면 닫힘
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".site-menu")) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}
