(() => {
/**
 * Desk phone: a handset resting on its cradle beside a twelve-key pad. The key
 * under the pointer goes down and its neighbours dip after it. At rest the
 * middle key is held, the one with the raised nub on a real phone.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, seg, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, put, reflect, register, solid,
} = HL;

const BW = 118, BD = 112, BZ = 14, KW = 15, KD = 13, GX = 20, GY = 18, KX = 50, KY = 36, TOP = 7;
const NAMES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "star", "0", "hash"], REST = 4;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let step = value;
  const C = Cam(45, 0.5, 2.15);
  fit(C, [[0, 0, 0], [BW, BD, 0], [BW, 0, 0], [0, BD, 0], [5, 0, 40], [0, 0, 30]], 200, 162);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const block = (x0, y0, x1, y1, r, b, z0, z1) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b), s = solid(g);
    put(s, prism(P, front, ring, inner, z0, z1));
    return s;
  };

  reflect(svg, g, P, front, rings(0, 0, BW, BD, 14, 2)[0], 0, 14);
  block(0, 0, BW, BD, 14, 2, 0, BZ);

  // the handset, far end to near end: earpiece, grip, mouthpiece
  block(7, 5, 37, 34, 11, 1.8, BZ, BZ + 17);
  block(12, 26, 32, 88, 8, 1.8, BZ + 8, BZ + 20);
  block(7, 78, 37, 107, 11, 1.8, BZ, BZ + 17);

  // the display, a low plate with two lines on it
  block(KX, 9, KX + 2 * GX + KW, 28, 4, 1.4, BZ, BZ + 3);
  for (const [y, w] of [[15, 38], [21, 24]]) mk("path", { d: seg(P(KX + 7, y, BZ + 3), P(KX + 7 + w, y, BZ + 3)), class: "nf lo" }, g);

  const keys = NAMES.map((name, i) => {
    const c = i % 3, r = Math.floor(i / 3), x = KX + c * GX, y = KY + r * GY;
    const [ring, inner] = rings(x, y, x + KW, y + KD, 4, 1.4);
    return { name, c, r, x, y, ring, inner, s: null, dip: tween(i === REST ? 1 : 0), last: null };
  });
  // painted from the far corner to the near one
  [...keys].sort((a, b) => a.x + a.y - b.x - b.y).forEach((k) => { k.s = solid(g); });
  const five = keys[REST], nub = mk("path", { class: "nf" }, five.s.g);

  /** The key whose resting top holds the point. Keys only go down, so the resting plane is in front of every pose. */
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, BZ + TOP);
    const c = Math.round((x - KX - KW / 2) / GX), r = Math.round((y - KY - KD / 2) / GY);
    return c < 0 || c > 2 || r < 0 || r > 3 ? -1 : r * 3 + c;
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const k of keys) {
      const v = tval(k.dip, now);
      if (!tdone(k.dip, now)) moving = true;
      if (v === k.last) continue;
      k.last = v;
      const z = BZ + TOP - clamp(v, 0, 1) * 5;
      put(k.s, prism(P, front, k.ring, k.inner, BZ, z));
      if (k === five) nub.setAttribute("d", seg(P(k.x + 5, k.y + KD / 2, z), P(k.x + KW - 5, k.y + KD / 2, z)));
    }
    return moving;
  });
  bag.add(B.unregister);

  let act = -2;
  function press(a) {
    if (a === act) return;
    act = a;
    const now = performance.now(), on = keys[a < 0 ? REST : a];
    for (const k of keys) {
      const d = Math.hypot(k.c - on.c, k.r - on.r);
      tset(k.dip, d === 0 ? 1 : a >= 0 && d < 1.5 ? 0.28 : 0, now, d * step);
      k.s.sil.classList.toggle("hi", k === on);
    }
    read.textContent = a < 0 ? "rest" : "key " + on.name;
    B.wake();
  }
  press(-1);

  bag.add(pointer(stage, { move: (p) => press(hit(p)), down: (p) => press(hit(p)), leave: () => press(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { step = v; }, destroy: bag.dispose };
}

  const stage = document.getElementById("phone");
  if (!stage) return;
  HL.inject(document);
  const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
  mount({ stage, svg, read: { textContent: "" } }, 45);
})();
