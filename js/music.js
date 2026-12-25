// Background music, an original piece in raga Pahadi. Nothing downloads or plays until the button is pressed.
(() => {
  const button = document.querySelector(".music");
  if (!button || !document.createElement("audio").canPlayType("audio/mpeg")) return;
  const label = button.querySelector("span");
  const track = new Audio();
  track.loop = true;
  let wanted = false;

  const show = (text) => {
    label.textContent = text;
    button.setAttribute("aria-label", text);
    button.classList.toggle("playing", wanted);
  };
  const play = () => track.play().catch((error) => {
    if (error.name === "AbortError") return;
    wanted = false;
    show("Music unavailable");
  });

  button.addEventListener("click", () => {
    wanted = !wanted;
    show(wanted ? "Pause music" : "Play music");
    if (!wanted) { track.pause(); return; }
    if (!track.src) track.src = "audio/pahadi.mp3?v=1";
    play();
  });
  // The music belongs to the page, so it stops while the visitor is in another tab
  document.addEventListener("visibilitychange", () => {
    if (!wanted) return;
    if (document.hidden) track.pause(); else play();
  });
  button.hidden = false;
})();
