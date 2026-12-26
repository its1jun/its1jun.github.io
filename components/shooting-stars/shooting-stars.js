// 별똥별 배경: 흰 점과 별똥별을 랜덤으로 만든다.
export function mount(box) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let maxStars, gapMin, gapMax;
  let timer = null;
  let resizeTimer = null;

  const rand = (a, b) => a + Math.random() * (b - a);

  // 화면 크기에 맞춰 개수를 조절 (1920x1080 화면을 기준 1배로 봄)
  function resize() {
    const scale = Math.min(1, Math.max(0.25, (innerWidth * innerHeight) / (1920 * 1080)));
    const dots = Math.round(80 * scale);
    maxStars = Math.max(2, Math.round(10 * scale));
    gapMin = 0.1 / Math.sqrt(scale);
    gapMax = 1.5 / Math.sqrt(scale);

    // 흰 점은 모자라면 더하고 남으면 지운다
    const current = box.querySelectorAll("i");
    for (let i = current.length - 1; i >= dots; i--) current[i].remove();
    for (let i = current.length; i < dots; i++) {
      const dot = document.createElement("i");
      dot.style.setProperty("--x", rand(0, 100) + "%");
      dot.style.setProperty("--y", rand(0, 100) + "%");
      dot.style.setProperty("--s", rand(1, 3) + "px");
      dot.style.setProperty("--o", rand(0.3, 0.9).toFixed(2));
      dot.style.setProperty("--t", rand(2, 6).toFixed(1) + "s");
      box.appendChild(dot);
    }
  }

  // 별똥별 하나 만들기: 떨어지고 나면 스스로 사라진다
  function spawn() {
    if (box.querySelectorAll("span").length >= maxStars) return;
    const star = document.createElement("span");
    star.style.setProperty("--x", rand(30, 110) + "%");
    star.style.setProperty("--y", rand(-10, 50) + "%");
    star.style.setProperty("--len", rand(5, 9).toFixed(1) + "em");
    star.style.setProperty("--dur", rand(1.8, 3).toFixed(1) + "s");
    star.addEventListener("animationend", () => star.remove());
    box.appendChild(star);
  }

  function loop() {
    spawn();
    timer = setTimeout(loop, rand(gapMin, gapMax) * 1000);
  }

  // 탭이 숨겨졌거나 "동작 줄이기"가 켜져 있으면 타이머를 멈춘다
  function update() {
    clearTimeout(timer);
    if (reduceMotion.matches) box.querySelectorAll("span").forEach((el) => el.remove());
    else if (!document.hidden) loop();
  }

  document.addEventListener("visibilitychange", update);
  reduceMotion.addEventListener("change", update);
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 200);
  });

  resize();
  update();
}
