// 음악 플레이어: 재생을 담당하고 나머지 기능을 연결한다.
//   settings.js 설정 / marquee.js 제목 / volume.js 볼륨 / playlist-view.js 목록 / expand.js 펼침
// ※ #player 상태 클래스: .expanded / .is-playing / .volume-open / .list-open
import { PLAYLIST_URL, SHUFFLE_PLAYLIST } from "./settings.js";
import { createMarquee } from "./marquee.js";
import { createPlaylistView } from "./playlist-view.js";
import { initVolume } from "./volume.js";
import { initExpand } from "./expand.js";

export function mount(player) {
  const $ = (id) => player.querySelector("#" + id);
  const audio = $("audio");
  const artistEl = $("artist");
  const seek = $("seek");
  const currentEl = $("current");
  const durationEl = $("duration");
  const playBtn = $("play");
  const prevBtn = $("prev");
  const nextBtn = $("next");

  const marquee = createMarquee(player);
  const list = createPlaylistView(player, (i) => playTrack(i));
  initVolume(player, audio);
  initExpand(player, marquee);

  let playlist = [];
  let index = 0;

  // 초 → "분:초" 형태로 변환
  function formatTime(sec) {
    if (!isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return m + ":" + s;
  }

  // index번째 곡을 불러옴 (자동 재생은 하지 않음)
  function loadTrack(i) {
    index = (i + playlist.length) % playlist.length;
    audio.src = playlist[index].src;
    marquee.setTitle(playlist[index].title);
    artistEl.textContent = playlist[index].artist || "";   // artist 가 없으면 빈 칸
    list.highlight(index);              // 목록에서 현재 곡 표시
    seek.value = 0;
    currentEl.textContent = "0:00";
    durationEl.textContent = "0:00";
  }

  function playTrack(i) {
    loadTrack(i);
    audio.play().catch(() => {}); // 파일이 없을 때 콘솔 오류가 쌓이지 않게 무시
  }

  playBtn.addEventListener("click", () => {
    if (playlist.length === 0) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  });

  // 오디오 상태에 맞춰 아이콘, LP판 회전(.is-playing)을 바꾼다
  function setPlaying(playing) {
    player.classList.toggle("is-playing", playing);
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  }
  audio.addEventListener("play", () => setPlaying(true));
  audio.addEventListener("pause", () => setPlaying(false));
  audio.addEventListener("ended", () => playTrack(index + 1));

  prevBtn.addEventListener("click", () => playTrack(index - 1));
  nextBtn.addEventListener("click", () => playTrack(index + 1));

  audio.addEventListener("error", () => {
    setPlaying(false);
    artistEl.textContent = "Load error";   // 제목은 그대로 두어 어떤 곡인지 보이게 함
  });

  audio.addEventListener("loadedmetadata", () => {
    durationEl.textContent = formatTime(audio.duration);
  });

  // 재생 중 바와 시간 갱신
  audio.addEventListener("timeupdate", () => {
    if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
    currentEl.textContent = formatTime(audio.currentTime);
  });

  // 바를 직접 움직여 재생 위치 이동
  seek.addEventListener("input", () => {
    if (audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
  });

  // 곡 목록을 무작위 순서로 섞은 "새 배열"을 돌려준다. (원래 배열은 바뀌지 않음)
  // 방식: 뒤에서부터 한 칸씩 내려오며 앞쪽 임의의 칸과 자리를 바꾼다. (모든 순서가 같은 확률로 나옴)
  function shuffleList(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function start(tracks) {
    playlist = SHUFFLE_PLAYLIST ? shuffleList(tracks) : tracks;
    if (playlist.length === 0) {
      marquee.setTitle("No tracks");
      return;
    }
    list.render(playlist);
    loadTrack(0);
    autoPlay();
  }

  // 바로 재생을 시도하고, 브라우저가 막으면 첫 클릭/키 입력 때 재생한다.
  function autoPlay() {
    audio.play().catch(() => {
      const events = ["click", "keydown"];
      const stop = () => {
        events.forEach((type) => document.removeEventListener(type, resume, true));
        audio.removeEventListener("play", stop);
      };
      function resume(e) {
        // 재생/이전/다음/목록 버튼은 각자의 동작에 맡김
        if (e.target.closest?.("#play, #prev, #next, .player-list-item")) return;
        audio.play().catch(() => {});   // 실패하면 리스너를 남겨 다음 입력에 다시 시도
      }
      events.forEach((type) => document.addEventListener(type, resume, true));
      audio.addEventListener("play", stop);   // 실제로 재생이 시작되면 해제
    });
  }

  fetch(PLAYLIST_URL)
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load " + PLAYLIST_URL);
      return res.json();
    })
    .then(start)
    .catch((err) => {
      console.error("[music-player]", err);
      marquee.setTitle("Playlist error");
    });
}
