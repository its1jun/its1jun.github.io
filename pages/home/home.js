// 홈 페이지: data/profile.json 의 값을 화면에 채운다. (규칙은 js/core/profile.js 맨 위 설명 참고)
import { loadProfile, applyProfile } from "../../js/core/profile.js";

export function mount(root) {
  let cancelled = false;   // 데이터가 오기 전에 페이지를 떠났을 때를 대비
  const page = root.querySelector(".page-home");

  // 성공하든 실패하든 끝나면 숨김을 풀어서 HTML 의 기본 글씨라도 보이게 한다.
  const done = () => page?.removeAttribute("data-loading");

  loadProfile()
    .then((data) => {
      if (cancelled) return;
      applyProfile(root, data);
      const handle = String(data.handle ?? "").trim();
      if (handle) document.title = handle;   // 탭 제목도 핸들을 따라감
      done();
    })
    .catch((err) => {
      console.error("[home]", err);
      if (!cancelled) done();
    });

  return () => { cancelled = true; };
}
