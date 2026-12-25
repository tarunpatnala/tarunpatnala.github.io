// The mountains at the foot of the page. The first time they scroll into view, letters fall like snow and build them.
(() => {
  const NAME = "TARUN", COLS = 280, LINES = 46, CELL_W = 10, CELL_H = 15, TRAIL = 9, FRAME = 1000 / 30;
  const box = document.querySelector(".mountains");
  const image = box && box.querySelector("img");
  if (!image || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) return;
  canvas.width = COLS * CELL_W;
  canvas.height = LINES * CELL_H;
  canvas.setAttribute("aria-hidden", "true");
  pen.font = "700 16px Menlo, Consolas, 'DejaVu Sans Mono', monospace";
  pen.textAlign = "center";
  pen.textBaseline = "middle";

  const show = () => { canvas.remove(); box.classList.remove("waiting"); };

  const fall = () => {
    const drops = Array.from({ length: COLS }, () => ({ start: Math.random() * 0.9, speed: 20 + Math.random() * 20, done: 0 }));
    let time = 0, last = performance.now();
    const tick = (now) => {
      if (now - last >= FRAME - 4) {
        time += Math.min(0.1, (now - last) / 1000);
        last = now;
        let busy = false;
        drops.forEach((drop, col) => {
          if (drop.done >= LINES) return;
          busy = true;
          const x = col * CELL_W;
          const head = Math.floor((time - drop.start) * drop.speed);
          const settled = Math.max(drop.done, Math.min(LINES, head - TRAIL + 1));
          if (settled > drop.done) {
            const y = drop.done * CELL_H, height = (settled - drop.done) * CELL_H;
            pen.clearRect(x, y, CELL_W, height);
            pen.drawImage(image, x, y, CELL_W, height, x, y, CELL_W, height);
            drop.done = settled;
          }
          for (let line = settled; line <= Math.min(head, LINES - 1); line++) {
            const age = (head - line) / TRAIL, y = line * CELL_H;
            pen.clearRect(x, y, CELL_W, CELL_H);
            pen.globalAlpha = age;
            pen.drawImage(image, x, y, CELL_W, CELL_H, x, y, CELL_W, CELL_H);
            pen.globalAlpha = (1 - age) ** 1.6;
            pen.fillStyle = "rgb(238, 238, 238)";
            pen.fillText(NAME[(col + 2 * line) % NAME.length], x + CELL_W / 2, y + CELL_H / 2 + 1);
            pen.globalAlpha = 1;
          }
        });
        if (!busy) { show(); return; }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  box.classList.add("waiting");
  box.append(canvas);
  new IntersectionObserver((entries, watcher) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    watcher.disconnect();
    image.decode().then(fall, show);
  }, { threshold: 0.35 }).observe(box);
})();
