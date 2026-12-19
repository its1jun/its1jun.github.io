// 홈 페이지: data/profile.json 의 값을 화면의 data-field 자리에 채운다.
// 값이 비어 있거나 "Uncertain" 이면 HTML 에 적힌 기본 표시(Uncertain)를 그대로 둔다.
const PROFILE_URL = "data/profile.json";

export function mount(root) {
  let cancelled = false;   // 데이터가 오기 전에 페이지를 떠났을 때를 대비

  fetch(PROFILE_URL)
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load " + PROFILE_URL);
      return res.json();
    })
    .then((data) => {
      if (cancelled) return;
      root.querySelectorAll("[data-field]").forEach((el) => {
        const value = String(data[el.dataset.field] ?? "").trim();
        if (!value || value.toLowerCase() === "uncertain") return;
        el.textContent = value;              // textContent 로 넣어 특수문자가 있어도 안전
        el.classList.remove("uncertain");    // 채워진 값은 회색 이탤릭 표시를 해제
      });
    })
    .catch((err) => console.error("[home]", err));

  return () => { cancelled = true; };
}
