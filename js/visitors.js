// Counts visitors with Vercount (open source, github.com/EvanNotFound/vercount) and shows the total. Only this page's address is sent.
// Opening the site once with ?visitors at the end leaves that browser out of the count.
(() => {
  const PAGE = "https://tarunpatnala.github.io/";
  const API = "https://events.vercount.one/api/v2/log";
  const line = document.querySelector(".visitors");
  if (!line) return;
  const remember = (key) => { try { localStorage.setItem(key, "1"); } catch { /* storage is off */ } };
  const known = (key) => { try { return localStorage.getItem(key) === "1"; } catch { return true; } };

  if (new URLSearchParams(location.search).has("visitors")) remember("owner");
  const counts = location.origin + "/" === PAGE && !known("owner") && !navigator.webdriver;

  const request = counts
    ? fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: PAGE, isNewUv: !known("counted") }),
        keepalive: true,
      })
    : fetch(`${API}?url=${encodeURIComponent(PAGE)}`);

  request
    .then((reply) => { if (!reply.ok) throw new Error(reply.status); return reply.json(); })
    .then(({ data }) => {
      if (counts) remember("counted");
      const total = Number(data.site_uv);
      if (total > 0) line.textContent = `${total.toLocaleString("en-AU")} ${total === 1 ? "visitor" : "visitors"} so far`;
    })
    .catch(() => { /* the page is complete without the count */ });
})();
