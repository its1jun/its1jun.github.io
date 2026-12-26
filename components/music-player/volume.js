// 볼륨 버튼과 볼륨 바. 값은 localStorage 에 저장한다.
import { DEFAULT_VOLUME } from "./settings.js";

export function initVolume(player, audio) {
  const volumeBtn = player.querySelector("#volume-btn");
  const volumeInput = player.querySelector("#volume");
  const volumeValue = player.querySelector("#volume-value");

  const VOLUME_KEY = "volume";

  function setVolumeOpen(open) {
    player.classList.toggle("volume-open", open);
    volumeBtn.setAttribute("aria-expanded", String(open));
  }

  volumeBtn.addEventListener("click", () => {
    setVolumeOpen(!player.classList.contains("volume-open"));
  });

  function applyVolume(percent) {
    audio.volume = percent / 100;              // 오디오 볼륨은 0~1 범위
    volumeInput.value = percent;
    volumeValue.textContent = percent + "%";
  }

  // 저장된 볼륨이 있으면 불러오고, 없으면 DEFAULT_VOLUME
  let savedVolume = DEFAULT_VOLUME;
  try {
    const stored = localStorage.getItem(VOLUME_KEY);
    const n = stored === null || stored.trim() === "" ? NaN : Number(stored);
    if (n >= 0 && n <= 100) savedVolume = n;   // 손상된 값은 무시
  } catch (e) {}
  applyVolume(savedVolume);

  volumeInput.addEventListener("input", () => {
    const percent = Number(volumeInput.value);
    applyVolume(percent);
    try {
      localStorage.setItem(VOLUME_KEY, percent);
    } catch (e) {}
  });
}
