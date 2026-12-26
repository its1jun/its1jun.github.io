// 노래 목록 열기/닫기, 항목 만들기, 현재 곡 강조
export function createPlaylistView(player, onSelect) {
  const listBtn = player.querySelector("#list-btn");
  const listEl = player.querySelector("#playlist-items");

  function setListOpen(open) {
    player.classList.toggle("list-open", open);
    listBtn.setAttribute("aria-expanded", String(open));
  }

  listBtn.addEventListener("click", () => {
    setListOpen(!player.classList.contains("list-open"));
  });

  // playlist 로 목록 항목(<li><button>)을 만든다.
  function render(tracks) {
    listEl.innerHTML = "";                  // 기존 항목 비우기
    tracks.forEach((track, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "player-list-item";
      btn.textContent = track.title;        // textContent 로 넣어 제목에 특수문자가 있어도 안전
      btn.addEventListener("click", () => onSelect(i));   // 누르면 그 곡을 바로 재생
      li.appendChild(btn);
      listEl.appendChild(li);
    });
    updateListFade();                       // 항목 수가 바뀌었으니 흐림 여부를 다시 계산
  }

  // 목록 위에 지나간 곡이 있으면 ".has-less", 아래에 더 볼 곡이 있으면 ".has-more" 를 붙여 그쪽을 흐리게 한다. (모양은 music-player.css)
  // 다시 계산하는 때: 스크롤할 때 / 목록 높이가 바뀔 때(열기, 닫기, 볼륨 바 열림) / 항목이 새로 만들어질 때
  function updateListFade() {
    const hasMore = listEl.scrollTop + listEl.clientHeight < listEl.scrollHeight - 1;   // 1px 여유: 소수점 오차 방지
    listEl.classList.toggle("has-more", hasMore);
    listEl.classList.toggle("has-less", listEl.scrollTop > 1);
  }
  listEl.addEventListener("scroll", updateListFade);
  new ResizeObserver(updateListFade).observe(listEl);   // 목록 높이가 바뀔 때마다 자동으로 호출됨

  // 현재 재생 중인 곡(index)을 목록에서 강조한다.
  function highlight(index) {
    listEl.querySelectorAll(".player-list-item").forEach((btn, i) => {
      btn.classList.toggle("is-current", i === index);
    });
  }

  return { render, highlight };
}
