// Counts visitors with Vercount (open source, github.com/EvanNotFound/vercount). Only this page's address is sent.
// Open the site with ?visitors at the end to see the count. That browser is then left out of it.
(() => {
  const PAGE = "https://tarunpatnala.github.io/";
  const API = "https://events.vercount.one/api/v2/log";
  const remember = (key) => { try { localStorage.setItem(key, "1"); } catch { /* storage is off */ } };
  const known = (key) => { try { return localStorage.getItem(key) === "1"; } catch { return true; } };

  if (new URLSearchParams(location.search).has("visitors")) {
    remember("owner");
    const line = document.createElement("p");
    line.className = "visitors";
    line.setAttribute("role", "status");
    line.textContent = "Loading the visitor count";
    document.querySelector(".contact .wrap").append(line);
    fetch(`${API}?url=${encodeURIComponent(PAGE)}`)
      .then((reply) => { if (!reply.ok) throw new Error(reply.status); return reply.json(); })
      .then(({ data }) => { line.textContent = `Visitors: ${data.site_uv.toLocaleString()}. Page views: ${data.site_pv.toLocaleString()}.`; })
      .catch(() => { line.textContent = "The visitor count didn't load. Try again in a minute."; });
    return;
  }

  if (location.origin + "/" !== PAGE || known("owner") || navigator.webdriver) return;
  const first = !known("counted");
  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: PAGE, isNewUv: first }),
    keepalive: true,
  }).then((reply) => { if (reply.ok) remember("counted"); }).catch(() => {});
})();
