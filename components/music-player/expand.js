// 펼치기/접기. 위쪽 LP판으로 펼치고, 곡 정보 줄이나 Esc 로 접는다.
export function initExpand(player, marquee) {
  const toggleTop = player.querySelector(".player-record-top");
  const toggleInfo = player.querySelector(".player-info");
  const toggles = [toggleTop, toggleInfo];

  function isExpanded() {
    return player.classList.contains("expanded");
  }

  // 플레이어를 펼치거나 접는다. (펼침 여부는 #player 의 ".expanded" 클래스로 표시)
  // 볼륨 바(.volume-open)와 노래 목록(.list-open)의 열림 상태는 접어도 그대로 기억된다.
  // (접힌 상태에서는 CSS가 두 클래스를 무시하므로 화면에 보이지 않음)
  function setExpanded(expanded) {
    player.classList.toggle("expanded", expanded);   // true면 추가, false면 제거
    // 키보드(Tab)로는 "지금 보이는 쪽"만 선택되게 함
    toggleTop.tabIndex = expanded ? -1 : 0;
    toggleInfo.tabIndex = expanded ? 0 : -1;
    // 스크린리더용 상태 표시
    toggles.forEach((el) => el.setAttribute("aria-expanded", String(expanded)));
    marquee.reset();
  }

  toggles.forEach((el) => {
    el.addEventListener("click", () => setExpanded(!isExpanded()));
    // 키보드: Enter 또는 Space 로도 동작
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setExpanded(!isExpanded());
      }
    });
  });

  // Esc 를 누르면 접힘
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isExpanded()) setExpanded(false);
  });
}
