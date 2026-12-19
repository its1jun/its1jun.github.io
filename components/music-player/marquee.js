// 제목 표시: 상자보다 길면 왼쪽으로 흐른다.
export function createMarquee(player) {
  const playerCard = player.querySelector(".player-card");
  const titleEl = player.querySelector("#title");           // 넘친 글씨를 가리는 상자
  const titleTrack = player.querySelector("#title-track");  // 실제로 움직이는 줄
  const titleText = player.querySelector("#title-text");
  const titleClone = player.querySelector("#title-clone");  // 끊김 없이 보이게 하는 복제본

  const MARQUEE_DELAY_MS = 5000;  // 흐르기 전에 쉬는 시간 (밀리초)
  const MARQUEE_SPEED = 40;       // 흐르는 속도 (초당 픽셀)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let marqueeTimer = null;

  function stopMarquee() {
    clearTimeout(marqueeTimer);
    titleTrack.classList.remove("is-running");
  }

  function scheduleMarquee() {
    marqueeTimer = setTimeout(() => titleTrack.classList.add("is-running"), MARQUEE_DELAY_MS);
  }

  // 제목이 넘치는지 다시 확인하고, 필요하면 흐르기를 (재)시작한다.
  // 제목이 바뀌었을 때, 펼침/접힘이 바뀌었을 때, 화면 크기가 바뀌었을 때 호출된다.
  function updateMarquee() {
    stopMarquee();
    titleEl.classList.remove("is-overflowing");
    // 동작 줄이기 설정이면 흐르지 않음
    if (reduceMotion.matches) return;
    // 글씨가 상자 안에 다 들어가면 흐를 필요 없음
    if (titleText.offsetWidth <= titleEl.clientWidth) return;

    titleEl.classList.add("is-overflowing");  // 복제본을 보이게 함
    // 복제본 너비(여백 + 글씨)만큼 이동해야 복제본 글씨가 원본 위치에 정확히 겹침
    const shift = titleClone.offsetWidth;
    titleTrack.style.setProperty("--marquee-shift", shift + "px");
    titleTrack.style.setProperty("--marquee-duration", shift / MARQUEE_SPEED + "s");
    scheduleMarquee();
  }

  // 한 바퀴 흐르기가 끝나면 처음 모습과 같으므로 멈추고, 5초 뒤 다시 시작
  titleTrack.addEventListener("animationend", (e) => {
    if (e.target !== titleTrack) return;
    titleTrack.classList.remove("is-running");
    scheduleMarquee();
  });

  // 카드 너비 또는 제목 글자 크기 변화가 끝나면 정확한 크기로 다시 확인
  playerCard.addEventListener("transitionend", (e) => {
    if (e.propertyName === "width" || e.propertyName === "font-size") updateMarquee();
  });

  // 제목을 바꾸고, 접힌 상태에서 가운데로 갈 거리(--title-center-shift)를 계산한다.
  // 접힌 카드 폭 = --card-w, 좌우 padding 0.75rem씩 → 제목 상자 폭 = 카드 폭 - 1.5rem (단위: px)
  function setTitle(text) {
    titleText.textContent = text;
    titleClone.textContent = text;
    const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const cardW = parseFloat(getComputedStyle(player).getPropertyValue("--card-w")) * rootFont;
    const boxW = cardW - 1.5 * rootFont;
    const shift = Math.max(0, (boxW - titleText.offsetWidth) / 2);   // 긴 제목은 0 (왼쪽 유지)
    titleTrack.style.setProperty("--title-center-shift", shift + "px");
    updateMarquee();
  }

  // 펼침/접힘 도중에는 너비가 계속 변하므로 흐르기를 멈춘다.
  // 다시 확인하는 것은 카드 전환이 끝날 때(transitionend) 처리된다.
  function reset() {
    stopMarquee();
    titleEl.classList.remove("is-overflowing");
  }

  return { setTitle, reset };
}
