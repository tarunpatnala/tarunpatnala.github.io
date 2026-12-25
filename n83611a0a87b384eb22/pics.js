/* Draws the pictures. Each one is a short list of steps, columns or numbers from the question data */
window.Pics = (function () {
  var dot = function (x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z'; };
  var ICONS = {
    alert: 'M12 4 21 19H3ZM12 10v4M12 16.5v.01',
    balance: 'M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5ZM19 7l-2.5 6h5Z',
    bolt: 'M13 3 5 14h6l-1 7 8-11h-6Z',
    book: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2ZM12 6v14',
    box: 'M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8',
    cart: 'M3 4h2.5l2 11h10l2-8H6.3' + dot(9, 19, 1.2) + dot(16, 19, 1.2),
    chart: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6',
    chat: 'M4 5h16v11H10l-4 4v-4H4ZM8 9h8M8 12h5',
    check: 'M5 12.5 10 17.5 19.5 7',
    chip: 'M7 7h10v10H7ZM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    clock: dot(12, 12, 9) + 'M12 7v5l3.5 2',
    cloud: 'M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18Z',
    code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
    db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    dice: 'M5 5h14v14H5ZM9 9v.01M15 9v.01M12 12v.01M9 15v.01M15 15v.01',
    doc: 'M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6',
    docs: 'M8 3h7l4 4v11H8ZM15 3v4h4M5 7v14h11',
    down: 'M12 4v15M6 13l6 6 6-6',
    eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z' + dot(12, 12, 3),
    filter: 'M4 5h16l-6 8v6l-4-2v-4Z',
    flag: 'M6 21V4h11l-2 4 2 4H6',
    gear: dot(12, 12, 6) + dot(12, 12, 2) + 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2',
    globe: dot(12, 12, 9) + 'M3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18',
    graph: dot(6, 7, 2.2) + dot(18, 6, 2.2) + dot(17, 18, 2.2) + dot(7, 17, 2.2) + 'M8.2 6.8l7.6-.6M17.9 8.2l-.8 7.6M9.2 17.2l5.6.6M7.6 8.6l7.9 7.7',
    hide: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM4 4l16 16',
    image: 'M4 5h16v14H4ZM4 16l5-5 4 4 2.5-2.5L20 16M15.5 8.5v.01',
    judge: 'M13 4l6 6M12 5 8 9l6 6 4-4M11 12l-7 7M13 20h7',
    key: dot(8, 15, 4) + 'M11 12.5 20 4M16 7.5l3 3',
    layers: 'M12 4l9 5-9 5-9-5ZM3 13l9 5 9-5',
    leaf: 'M5 19C4 10 10 4 20 4c0 10-6 16-15 15ZM5 19l8-8',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    lock: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2',
    log: 'M9 6h11M9 12h11M9 18h11M4.5 6v.01M4.5 12v.01M4.5 18v.01',
    loop: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4',
    mail: 'M3 6h18v12H3ZM3 7l9 7 9-7',
    mask: 'M3 7c3 1 6 1 9 0 3 1 6 1 9 0 0 6-2 10-5 10-2 0-2.5-2-4-2s-2 2-4 2c-3 0-5-4-5-10ZM7.5 11h2M14.5 11h2',
    mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
    model: dot(5, 6, 2) + dot(5, 18, 2) + dot(12, 12, 2) + dot(19, 6, 2) + dot(19, 18, 2) + 'M6.6 7.3l3.8 3.3M6.6 16.7l3.8-3.3M13.6 10.7l3.8-3.3M13.6 13.3l3.8 3.3',
    money: dot(12, 12, 9) + 'M15 8.7c-.8-.9-1.8-1.3-3-1.3-1.7 0-2.9.8-2.9 2.2 0 3.2 6 1.6 6 4.8 0 1.5-1.4 2.3-3.1 2.3-1.3 0-2.5-.4-3.3-1.4M12 5.5v13',
    phone: 'M8 3h8v18H8ZM11 18h2',
    plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0ZM12 17v4',
    robot: 'M5 9h14v10H5ZM12 5v4M12 4v.01M9 13v1M15 13v1M10 16.5h4M3 13v3M21 13v3',
    scissors: dot(6, 6, 2.5) + dot(6, 18, 2.5) + 'M8 7.5 20 17M8 16.5 20 7',
    search: dot(10.5, 10.5, 6.5) + 'M15.5 15.5 21 21',
    server: 'M4 4h16v7H4ZM4 13h16v7H4ZM8 7.5v.01M8 16.5v.01M12 7.5h5M12 16.5h5',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z',
    speaker: 'M4 9h4l5-4v14l-5-4H4ZM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z',
    table: 'M4 5h16v14H4ZM4 10h16M4 14.5h16M10 5v14',
    tag: 'M4 4h8l8 8-8 8-8-8ZM8 8v.01',
    target: dot(12, 12, 9) + dot(12, 12, 5) + dot(12, 12, 1),
    text: 'M5 6h14M5 6v2.5M19 6v2.5M12 6v13M9 19h6',
    tool: 'M14.5 3.5a5 5 0 0 0-4.6 6.7L3.5 16.6l3.9 3.9 6.4-6.4a5 5 0 0 0 6.7-4.6l-3.2 2-3-.8-.8-3Z',
    unlock: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 6.8-1.2M12 14.5v2',
    up: 'M12 20V5M6 11l6-6 6 6',
    user: dot(12, 8, 4) + 'M4.5 20.5a7.5 7.5 0 0 1 15 0',
    users: dot(9, 8.5, 3.5) + 'M2.5 19.5a6.5 6.5 0 0 1 13 0M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.3',
    vector: dot(6, 16, 1.4) + dot(10, 13, 1.4) + dot(9, 18.5, 1.4) + dot(16, 6, 1.4) + dot(14.5, 10, 1.4) + dot(19, 9.5, 1.4),
    video: 'M3 6h12v12H3ZM15 10.5l6-3.5v10l-6-3.5Z',
    x: 'M6 6l12 12M18 6 6 18',
    next: 'M4 12h15M13 6l6 6-6 6'
  };
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function icon(name) {
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', ICONS[name] || ICONS.doc); s.appendChild(p);
    return s;
  }
  function picture(node, label) {
    node.setAttribute('role', 'img'); node.setAttribute('aria-label', label);
    return node;
  }

  /* One small picture for each answer: what it is, then what it does */
  function strip(steps) {
    var n = el('div', 'strip');
    steps.forEach(function (s, i) {
      if (i) { var a = el('span', 'to'); a.appendChild(icon('next')); n.appendChild(a); }
      var c = el('span', 'cell'), r = el('span', 'ring');
      r.appendChild(icon(s[0])); c.appendChild(r); c.appendChild(el('span', '', s[1])); n.appendChild(c);
    });
    return picture(n, 'Picture: ' + steps.map(function (s) { return s[1]; }).join(', then '));
  }

  function flow(d) {
    var n = el('div', 'flow' + (d.t === 'loop' ? ' looped' : ''));
    d.s.forEach(function (s, i) {
      if (i) { var a = el('span', 'to'); a.appendChild(icon('next')); n.appendChild(a); }
      var c = el('div', 'node' + (s[2] ? ' key' : ''));
      c.appendChild(icon(s[0])); c.appendChild(el('span', '', s[1])); n.appendChild(c);
    });
    return [n, d.s.map(function (s) { return s[1]; }).join(', then ') + (d.t === 'loop' ? ', and then it repeats' : '')];
  }
  function versus(d) {
    var n = el('div', 'versus');
    d.s.forEach(function (s) {
      var c = el('div', 'card' + (s[2] ? ' key' : '')), u = el('ul');
      c.appendChild(el('strong', '', s[0]));
      s[1].forEach(function (p) { u.appendChild(el('li', '', p)); });
      c.appendChild(u); n.appendChild(c);
    });
    return [n, d.s.map(function (s) { return s[0] + ': ' + s[1].join(', '); }).join('. ')];
  }
  function rank(d) {
    var n = el('div', 'rank');
    d.s.forEach(function (s, i) {
      var c = el('div', 'step' + (s[1] ? ' key' : ''), s[0]);
      c.style.setProperty('--w', Math.round(46 + 54 * i / Math.max(1, d.s.length - 1)) + '%'); n.appendChild(c);
    });
    return [n, 'In order: ' + d.s.map(function (s) { return s[0]; }).join(', ')];
  }
  function nest(d) {
    var n = el('div', 'nest'), at = n;
    d.s.forEach(function (s) {
      var c = el('div', 'layer' + (s[1] ? ' key' : '')); c.appendChild(el('span', '', s[0])); at.appendChild(c); at = c;
    });
    return [n, d.s.map(function (s) { return s[0]; }).join(', which contains ')];
  }
  function hub(d) {
    var n = el('div', 'hub'), row = el('div', 'spokes');
    n.appendChild(el('div', 'node key', d.c));
    d.s.forEach(function (s) { row.appendChild(el('div', 'node', s)); });
    n.appendChild(row);
    return [n, d.c + ' connects to: ' + d.s.join(', ')];
  }
  function bars(d) {
    var n = el('div', 'meters'), max = Math.max.apply(0, d.s.map(function (s) { return Math.abs(s[1]); }));
    var split = d.s.some(function (s) { return s[1] < 0; });
    if (split) n.classList.add('split');
    d.s.forEach(function (s) {
      var r = el('div', 'meter' + (s[2] ? ' key' : '') + (s[1] < 0 ? ' minus' : '')), t = el('span', 'track'), b = el('span', 'fill');
      b.style.width = Math.max(1, Math.abs(s[1]) / max * (split ? 50 : 100)) + '%';
      t.appendChild(b); r.appendChild(el('span', 'what', s[0])); r.appendChild(t);
      r.appendChild(el('span', 'value', (split && s[1] > 0 ? '+' : s[1] < 0 ? '\u2212' : '') + Math.abs(s[1]).toLocaleString('en-AU')));
      n.appendChild(r);
    });
    return [n, d.s.map(function (s) { return s[0] + ' ' + s[1]; }).join(', ')];
  }
  /* The four results of a yes or no model. The formula uses the bright squares */
  function matrix(d) {
    var F = {
      recall: ['TP FN', 'Recall = found cases \u00f7 all real cases'],
      precision: ['TP FP', 'Precision = right flags \u00f7 all flags'],
      f1: ['TP FP FN', 'F1 combines precision and recall, so both kinds of mistake count']
    }[d.s], n = el('div', 'matrix');
    [['', 'Model says yes', 'Model says no'], ['Really yes', 'TP|Found', 'FN|Missed'], ['Really no', 'FP|False alarm', 'TN|Correctly left alone']].forEach(function (r) {
      r.forEach(function (c) {
        var p = c.split('|');
        n.appendChild(el('span', p[1] ? 'box' + (F[0].indexOf(p[0]) > -1 ? ' key' : '') : 'head', p[1] || p[0]));
      });
    });
    return [n, F[1], F[1]];
  }

  /* Small charts. The points are made up to show the shape of each idea */
  var W = 360, H = 190;
  function c(x, y, k) { return '<circle cx="' + x + '" cy="' + y + '" r="5" class="' + (k || 'soft') + '"/>'; }
  function path(p, k) { return '<path d="' + p + '" class="' + (k || 'line') + '"/>'; }
  function label(x, y, t, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'start') + '">' + t + '</text>'; }
  var AXES = path('M24 10V166H350', 'axis');
  var pts = function (list, k) { return list.map(function (p) { return c(p[0], p[1], k); }).join(''); };
  var CURVE = [[50, 140], [85, 118], [120, 84], [155, 78], [190, 58], [225, 66], [260, 88], [295, 92], [330, 124]];
  var PLOTS = {
    regression: ['Each dot is a past sale. The line predicts a price for any age.', AXES + pts([[50, 38], [80, 52], [110, 50], [140, 76], [175, 84], [205, 98], [240, 104], [275, 128], [320, 138]]) + path('M36 30 340 150', 'line bright') + label(350, 184, 'Age of machine', 'end') + label(32, 20, 'Sale price')],
    cluster: ['No labels are given. The model finds the groups.', AXES + pts([[70, 120], [88, 136], [96, 112], [112, 128], [78, 142]]) + pts([[180, 46], [200, 60], [212, 40], [192, 74], [224, 58]], 'bright') + pts([[284, 118], [300, 134], [318, 114], [296, 104], [326, 132]], 'ringed') + '<ellipse cx="90" cy="128" rx="42" ry="32" class="dash"/><ellipse cx="202" cy="56" rx="42" ry="34" class="dash"/><ellipse cx="305" cy="120" rx="42" ry="32" class="dash"/>'],
    anomaly: ['Most days look alike. One point is far from the normal pattern.', AXES + pts([[50, 128], [78, 120], [106, 132], [134, 122], [162, 126], [218, 130], [246, 120], [274, 126], [302, 132], [330, 122]]) + c(190, 40, 'bright') + '<circle cx="190" cy="40" r="13" class="dash"/>' + label(212, 44, 'Unusual spike') + label(32, 20, 'Spending')],
    series: ['Past values, in time order, are used to predict the next ones.', AXES + path('M30 120 60 88 90 112 120 78 150 104 180 66 210 94 240 58') + path('M240 58 270 84 300 48 330 74', 'line bright dashes') + label(100, 184, 'Past', 'middle') + label(290, 184, 'Prediction', 'middle') + path('M240 16V166', 'dash')],
    good: ['The line follows the main trend, so it also suits new points.', AXES + pts(CURVE) + path('M36 156C100 74 170 48 210 60S300 96 340 134', 'line bright')],
    over: ['The line chases every point, so new points fall far from it.', AXES + pts(CURVE) + path('M36 160C44 150 46 146 50 140S72 150 85 118 104 64 120 84 142 102 155 78 176 34 190 58 212 90 225 66 246 60 260 88 282 118 295 92 316 96 330 124', 'line bright')],
    embed: ['Things with similar meaning sit close together.', pts([[84, 62], [112, 84]], 'bright') + label(96, 54, 'low-cost airfare') + label(126, 90, 'cheap flights') + pts([[250, 128], [276, 146]]) + label(262, 114, 'garden chair', 'middle') + label(276, 172, 'wooden stool', 'middle') + '<ellipse cx="126" cy="72" rx="104" ry="42" class="dash"/>'],
    diffusion: ['The model removes a little noise at each step.', '']
  };
  (function () {
    var seed = 7, r = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, out = '';
    [0, 1, 2, 3].forEach(function (k) {
      var x = 6 + k * 90, i;
      out += '<rect x="' + x + '" y="46" width="76" height="76" class="frame"/>';
      if (k) out += '<g opacity="' + [0, .3, .65, 1][k] + '">' + path('M' + (x + 4) + ' 118l22-32 15 20 11-14 20 26Z', 'line bright') + '<circle cx="' + (x + 56) + '" cy="64" r="7" class="bright"/></g>';
      for (i = 0; i < [110, 60, 22, 0][k]; i++) out += '<rect x="' + (x + 3 + r() * 68).toFixed(1) + '" y="' + (49 + r() * 68).toFixed(1) + '" width="3" height="3" class="soft"/>';
      if (k < 3) out += path('M' + (x + 78) + ' 84h9', 'axis');
    });
    PLOTS.diffusion[1] = out + label(44, 146, 'Noise', 'middle') + label(314, 146, 'Picture', 'middle');
  })();
  function plot(d) {
    var p = PLOTS[d.s], n = el('div', 'plot');
    n.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + p[1] + '</svg>';
    return [n, p[0], p[0]];
  }

  var KINDS = { flow: flow, loop: flow, vs: versus, rank: rank, nest: nest, hub: hub, bars: bars, cm: matrix, plot: plot };
  function figure(d) {
    var f = el('figure', 'figure'), r = KINDS[d.t](d), note = d.n || r[2];
    f.appendChild(picture(r[0], 'Diagram: ' + r[1]));
    if (note) f.appendChild(el('figcaption', '', note));
    return f;
  }
  return { icon: icon, strip: strip, figure: figure };
})();
