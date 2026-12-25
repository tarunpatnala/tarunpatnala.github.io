/* Exam mode, spot check and saved progress. Everything stays in this browser */
(function () {
  var KEY = 'aif-practice-1', MINUTES = 90, LETTERS = 'ABCDE', WORDS = ['', 'one', 'two', 'three'];
  var DOMAINS = {
    1: ['Fundamentals of AI and ML', 20], 2: ['Fundamentals of GenAI', 24], 3: ['Applications of Foundation Models', 28],
    4: ['Guidelines for Responsible AI', 14], 5: ['Security, Compliance, and Governance for AI Solutions', 14]
  };
  var TASKS = {
    '1.1': 'Explain basic AI concepts and terminologies', '1.2': 'Identify practical use cases for AI', '1.3': 'Describe the AI/ML development lifecycle',
    '2.1': 'Explain the basic concepts of generative AI', '2.2': 'Understand the capabilities and limitations of GenAI for solving business problems',
    '2.3': 'Describe AWS infrastructure and technologies for building GenAI applications', '3.1': 'Describe design considerations for applications that use foundation models',
    '3.2': 'Choose effective prompt engineering techniques', '3.3': 'Describe the training and fine-tuning process for FMs', '3.4': 'Describe methods to evaluate FM performance',
    '4.1': 'Explain the development of AI systems that are responsible', '4.2': 'Recognize the importance of transparent and explainable models',
    '5.1': 'Explain methods to secure AI systems', '5.2': 'Recognize governance and compliance regulations for AI systems'
  };
  var EXAMS = { e1: 'Exam 1', e2: 'Exam 2', e3: 'Exam 3' };
  var main = document.getElementById('main'), live = document.getElementById('live'), box = document.getElementById('ask');
  var cache = {}, state, canSave = true, onKey = null, stop = null, firstView = true, turn = 0;

  /* Saved progress */
  function fresh() { return { exams: {}, spot: { seen: {}, missed: [], domain: '0', only: false, queue: [], at: 0, picks: [], checked: false }, keys: true }; }
  function read() {
    var s = fresh(), old;
    try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) { canSave = false; }
    if (old && old.exams && old.spot) { s.exams = old.exams; Object.assign(s.spot, old.spot); s.keys = old.keys !== false; }
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch (e) { canSave = false; } }

  /* Small helpers */
  function h(tag, props) {
    var n = document.createElement(tag), i;
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k === 'cls') n.className = v;
      else if (v === true) n.setAttribute(k, '');
      else n.setAttribute(k, v);
    });
    for (i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(function (k) { add(n, k); });
    else n.appendChild(kid.nodeType ? kid : document.createTextNode(kid));
  }
  function button(text, go, cls, props) { return h('button', Object.assign({ type: 'button', cls: 'button ' + (cls || ''), onclick: go }, props), text); }
  function say(text) { live.textContent = ''; setTimeout(function () { live.textContent = text; }, 60); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
  function percent(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function shuffle(list) {
    var a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function clock(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60);
    return m + ':' + ('0' + s % 60).slice(-2);
  }
  function load(name) {
    if (cache[name]) return Promise.resolve(cache[name]);
    return fetch('data/' + name + '.json?v=1').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { return (cache[name] = d); });
  }
  function isRight(q, picks) {
    return !!picks && picks.length === q.pick && picks.every(function (i) { return q.options[i].ok; });
  }
  function ask(title, body, buttons) {
    var row = document.getElementById('ask-actions'), text = document.getElementById('ask-body');
    document.getElementById('ask-title').textContent = title;
    text.textContent = ''; row.textContent = '';
    body.forEach(function (b) { text.appendChild(h('p', {}, b)); });
    buttons.forEach(function (b) { row.appendChild(button(b[0], function () { box.close(); if (b[1]) b[1](); }, b[2])); });
    box.showModal();
  }
  function show(title, nodes, focus) {
    main.textContent = ''; add(main, nodes);
    if (!canSave) main.insertBefore(h('p', { cls: 'notice' }, 'This browser is blocking saved data, so your progress will be lost when you close the page.'), main.firstChild);
    document.title = title + ' | AI Practitioner practice';
    if (!firstView) {
      scrollTo(0, 0);
      var t = focus || main.querySelector('h1');
      if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    }
    firstView = false;
  }

  /* A question that can still be answered */
  function choices(q, picks, change) {
    var many = q.pick > 1, hint = h('p', { cls: 'hint', id: 'hint' }, many ? 'Choose ' + WORDS[q.pick] + ' answers.' : 'Choose one answer.');
    var inputs = q.options.map(function (o, i) {
      return h('input', { type: many ? 'checkbox' : 'radio', name: 'answer', value: i, checked: picks.indexOf(i) > -1, onchange: function () { pick(i, this.checked); } });
    });
    function pick(i, on) {
      if (!many) picks = [i];
      else if (!on) picks = picks.filter(function (p) { return p !== i; });
      else if (picks.length >= q.pick) {
        inputs[i].checked = false;
        hint.textContent = 'You can only choose ' + WORDS[q.pick] + '. Clear one first.';
        say(hint.textContent);
        return;
      } else picks = picks.concat(i).sort();
      if (many) hint.textContent = 'Choose ' + WORDS[q.pick] + ' answers. ' + picks.length + ' chosen.';
      change(picks);
    }
    return {
      node: h('fieldset', { 'aria-describedby': 'hint' }, h('legend', {}, q.q), hint, h('div', { cls: 'options' }, q.options.map(function (o, i) {
        return h('label', { cls: 'option' }, inputs[i], h('span', { cls: 'letter', 'aria-hidden': 'true' }, LETTERS[i]), h('span', {}, o.text));
      }))),
      press: function (i) {
        if (!inputs[i]) return;
        inputs[i].checked = many ? !inputs[i].checked : true;
        inputs[i].focus(); pick(i, inputs[i].checked);
      }
    };
  }

  /* The same question with the answer, a picture and a reason for every option */
  function explained(q, picks) {
    return h('div', { cls: 'explained' },
      Pics.figure(q.pic),
      h('ol', { cls: 'answers' }, q.options.map(function (o, i) {
        var mine = picks.indexOf(i) > -1;
        return h('li', { cls: (o.ok ? 'ok' : 'no') + (mine ? ' mine' : '') },
          h('span', { cls: 'mark' }, Pics.icon(o.ok ? 'check' : 'x')),
          h('div', { cls: 'reason' },
            h('p', { cls: 'said' }, h('span', { cls: 'letter' }, LETTERS[i] + '. '), o.text),
            h('p', { cls: 'tags' }, h('span', {}, o.ok ? 'Correct answer' : 'Wrong answer'), mine && h('span', { cls: 'yours' }, 'Your choice')),
            h('p', {}, o.why)),
          Pics.strip(o.pic));
      })),
      h('div', { cls: 'source' },
        h('p', { cls: 'quiet' }, 'Domain ' + q.task[0] + ': ' + DOMAINS[q.task[0]][0] + '. Task ' + q.task + ': ' + TASKS[q.task] + '.'),
        h('p', {}, 'Read more: ', q.links.map(function (l, i) {
          return [i ? ', ' : '', h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.title)];
        }))));
  }

  /* Front page */
  function begin(id) { slot(id).now = { left: MINUTES * 60000, at: 0, picks: {}, flags: {} }; save(); go('#/exam/' + id); }
  function slot(id) { return state.exams[id] || (state.exams[id] = { tries: [] }); }
  function home() {
    var sp = state.spot, seen = Object.keys(sp.seen).length;
    show('Exams', [
      h('div', { cls: 'intro' },
        h('h1', {}, 'Practise for the AWS AI Practitioner exam'),
        h('p', { cls: 'lead' }, 'Three timed exams and 112 spot-check questions for AIF-C01, based on version 1.2 of the exam guide. Every answer is explained with a picture.')),
      h('section', { 'aria-labelledby': 'exams' }, h('h2', { id: 'exams' }, 'Exams'),
        h('ul', { cls: 'rows' }, Object.keys(EXAMS).map(function (id) {
          var s = slot(id), n = s.now, last = s.last, best = s.tries.reduce(function (m, t) { return Math.max(m, t.right); }, 0);
          return h('li', {}, h('div', {}, h('h3', {}, EXAMS[id]),
            h('p', { cls: 'quiet' }, n ? 'In progress. ' + Object.keys(n.picks).length + ' of 65 answered, ' + clock(n.left) + ' left.' : last ? 'Last score ' + last.right + ' of 65. Best ' + best + ' of 65.' : '65 questions, 90 minutes.')),
            h('div', { cls: 'actions' },
              last && h('a', { href: '#/results/' + id }, 'See results'),
              n ? button('Continue', function () { go('#/exam/' + id); }, '', { 'aria-label': 'Continue ' + EXAMS[id] })
                : button(last ? 'Start again' : 'Start', function () { begin(id); }, last ? 'plain' : '', { 'aria-label': (last ? 'Start again: ' : 'Start ') + EXAMS[id] })));
        })),
        h('p', { cls: 'quiet after' }, 'The clock stops when you leave an exam, and your answers are saved in this browser.')),
      h('section', { 'aria-labelledby': 'spot' }, h('h2', { id: 'spot' }, 'Spot check'),
        h('ul', { cls: 'rows' }, h('li', {}, h('div', {}, h('h3', {}, 'One question at a time'),
          h('p', { cls: 'quiet' }, seen ? seen + ' of 112 answered. ' + (sp.missed.length ? plural(sp.missed.length, 'question') + ' to retry.' : 'Nothing to retry.') : 'Pick a domain, answer, and see why straight away.')),
          h('div', { cls: 'actions' }, button(seen ? 'Continue' : 'Start', function () { go('#/spot'); }, '', { 'aria-label': (seen ? 'Continue' : 'Start') + ' spot check' }))))),
      h('section', { 'aria-labelledby': 'real' }, h('h2', { id: 'real' }, 'The real exam'),
        h('div', { cls: 'facts' },
          h('dl', {},
            h('div', {}, h('dt', {}, 'Questions'), h('dd', {}, '65. AWS scores 50 of them and does not say which.')),
            h('div', {}, h('dt', {}, 'Time'), h('dd', {}, '90 minutes')),
            h('div', {}, h('dt', {}, 'Question types'), h('dd', {}, 'Multiple choice and multiple response')),
            h('div', {}, h('dt', {}, 'To pass'), h('dd', {}, '700 on a scale from 100 to 1,000')),
            h('div', {}, h('dt', {}, 'Guessing'), h('dd', {}, 'No penalty, so answer every question'))),
          h('table', {}, h('caption', {}, 'Share of scored questions'), h('tbody', {}, Object.keys(DOMAINS).map(function (d) {
            return h('tr', {}, h('th', { scope: 'row' }, DOMAINS[d][0]), h('td', {}, DOMAINS[d][1] + '%'));
          })))),
        h('p', { cls: 'after' }, h('a', { href: 'https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html', target: '_blank', rel: 'noopener noreferrer' }, 'Read the official exam guide'))),
      h('section', { 'aria-labelledby': 'keys' }, h('h2', { id: 'keys' }, 'Keyboard and saved data'),
        h('p', {}, h('kbd', {}, 'A'), ' to ', h('kbd', {}, 'E'), ' choose an answer, ', h('kbd', {}, 'N'), ' and ', h('kbd', {}, 'P'), ' move to the next and previous question, and ', h('kbd', {}, 'F'), ' flags a question. ', h('kbd', {}, 'Enter'), ' checks a spot-check answer.'),
        h('label', { cls: 'switch' }, h('input', { type: 'checkbox', checked: state.keys, onchange: function () { state.keys = this.checked; save(); } }), h('span', {}, 'Use letter shortcuts')),
        button('Clear saved progress', function () {
          ask('Clear all saved progress?', ['This removes your exam answers, scores and retry list from this browser. You cannot undo it.'], [['Keep it', null, ''], ['Clear progress', function () { state = fresh(); save(); home(); say('Progress cleared.'); }, 'plain']]);
        }, 'plain'))
    ]);
  }

  /* Exam mode */
  function exam(id, qs) {
    var run = slot(id).now;
    if (!run) { go('#/'); return; }
    var timer = h('span', { cls: 'timer', role: 'timer' }), place = h('div', { cls: 'question' }), grid = h('ol', { cls: 'numbers' }), count = h('span');
    var tick = Date.now(), warned = [10, 5, 1].filter(function (m) { return run.left > m * 60000; }), saved = 0, current;
    var side = h('details', { cls: 'navigator', open: matchMedia('(min-width: 62rem)').matches }, h('summary', {}, 'All questions', count), grid,
      h('ul', { cls: 'legend' }, h('li', { cls: 'done' }, 'Answered'), h('li', {}, 'Not answered'), h('li', { cls: 'flagged' }, 'Flagged')));

    function left() {
      var now = Date.now(), gap = now - tick; tick = now;
      /* A gap this long means the computer was asleep, so it does not count */
      if (gap > 0 && gap < 300000) run.left -= gap;
    }
    function beat() {
      left();
      timer.textContent = clock(run.left) + ' left';
      timer.classList.toggle('low', run.left < 300000);
      if (warned.length && run.left <= warned[0] * 60000) say(plural(warned.shift(), 'minute') + ' left.');
      if (Date.now() - saved > 5000) { saved = Date.now(); save(); }
      if (run.left <= 0) finish(true);
    }
    function mark() {
      var n = Object.keys(run.picks).length, f = Object.keys(run.flags).length;
      count.textContent = n + ' answered' + (f ? ', ' + f + ' flagged' : '');
      qs.forEach(function (q, i) {
        var b = grid.children[i].firstChild, d = !!run.picks[q.id], g = !!run.flags[q.id];
        b.className = (d ? 'done' : '') + (g ? ' flagged' : '');
        if (i === run.at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.setAttribute('aria-label', 'Question ' + (i + 1) + (d ? ', answered' : ', not answered') + (g ? ', flagged' : ''));
      });
    }
    function flag() {
      var q = qs[run.at], on = !run.flags[q.id];
      if (on) run.flags[q.id] = 1; else delete run.flags[q.id];
      save(); mark();
      var b = place.querySelector('.flag'); b.setAttribute('aria-pressed', on); b.lastChild.textContent = on ? 'Flagged for review' : 'Flag for review';
      say(on ? 'Flagged for review.' : 'Flag removed.');
    }
    function to(i, quiet) {
      run.at = Math.max(0, Math.min(qs.length - 1, i)); save();
      var q = qs[run.at], last = run.at === qs.length - 1, f = !!run.flags[q.id];
      current = choices(q, run.picks[q.id] || [], function (p) {
        if (p.length) run.picks[q.id] = p; else delete run.picks[q.id];
        save(); mark();
      });
      place.textContent = '';
      add(place, h('form', { onsubmit: function (e) { e.preventDefault(); if (last) check(); else to(run.at + 1); } },
        h('p', { cls: 'quiet', tabindex: '-1' }, 'Question ' + (run.at + 1) + ' of ' + qs.length),
        current.node,
        h('div', { cls: 'actions' },
          button('Previous', function () { to(run.at - 1); }, 'plain', { disabled: run.at === 0 }),
          h('button', { type: 'button', cls: 'button plain flag', 'aria-pressed': String(f), onclick: flag }, Pics.icon('flag'), h('span', {}, f ? 'Flagged for review' : 'Flag for review')),
          h('button', { type: 'submit', cls: 'button' }, last ? 'Finish exam' : 'Next'))));
      mark();
      if (!quiet) { place.querySelector('p').focus({ preventScroll: true }); if (place.getBoundingClientRect().top < 0) scrollTo(0, 0); }
    }
    function check() {
      var blank = qs.filter(function (q) { return !run.picks[q.id]; }).length, half = qs.filter(function (q) { var p = run.picks[q.id]; return p && p.length < q.pick; }).length, f = Object.keys(run.flags).length;
      var notes = [blank || half || f ? null : 'You have answered every question.', blank ? plural(blank, 'question has', 'questions have') + ' no answer. Unanswered questions count as wrong.' : null,
        half ? plural(half, 'question needs', 'questions need') + ' a second choice.' : null, f ? plural(f, 'question is', 'questions are') + ' flagged for review.' : null].filter(Boolean);
      ask('Finish the exam?', notes, [['Keep going', null, 'plain'], ['Finish and see results', function () { finish(false); }, '']]);
    }
    function finish(timeUp) {
      if (stop) { stop(); stop = null; }
      if (box.open) box.close();
      var s = slot(id), right = qs.filter(function (q) { return isRight(q, run.picks[q.id]); }).length;
      s.last = { picks: run.picks, flags: run.flags, right: right, used: MINUTES * 60000 - Math.max(0, run.left), when: Date.now(), timeUp: timeUp };
      s.tries = s.tries.concat({ when: Date.now(), right: right }).slice(-20);
      delete s.now; save(); go('#/results/' + id);
    }
    qs.forEach(function (q, i) { grid.appendChild(h('li', {}, h('button', { type: 'button', onclick: function () { to(i); } }, String(i + 1)))); });
    show(EXAMS[id], [
      h('div', { cls: 'exam-bar' }, h('h1', {}, EXAMS[id]), timer, h('div', { cls: 'actions' },
        button('Save and leave', function () { go('#/'); }, 'plain'), button('Finish exam', check, 'plain'))),
      h('div', { cls: 'exam' }, place, side)
    ]);
    to(run.at, true); beat();
    var beating = setInterval(beat, 500), keep = function () { left(); save(); };
    addEventListener('pagehide', keep); document.addEventListener('visibilitychange', keep);
    stop = function () { clearInterval(beating); removeEventListener('pagehide', keep); document.removeEventListener('visibilitychange', keep); if (slot(id).now) { left(); save(); } };
    onKey = function (k) {
      if (k === 'n') { if (run.at < qs.length - 1) to(run.at + 1); } else if (k === 'p') { if (run.at) to(run.at - 1); }
      else if (k === 'f') flag(); else if (LETTERS.toLowerCase().indexOf(k) > -1) current.press(LETTERS.toLowerCase().indexOf(k)); else return false;
      return true;
    };
  }

  /* Results and review */
  function results(id, qs) {
    var r = slot(id).last;
    if (!r) { go('#/'); return; }
    var rows = Object.keys(DOMAINS).map(function (d) {
      var all = qs.filter(function (q) { return q.task[0] === d; });
      return { d: d, all: all.length, right: all.filter(function (q) { return isRight(q, r.picks[q.id]); }).length };
    });
    var low = rows.slice().sort(function (a, b) { return a.right / a.all - b.right / b.all; })[0], score = percent(r.right, qs.length);
    var list = h('div', { cls: 'review' }), found = h('p', { cls: 'quiet', role: 'status' });
    var kinds = {
      all: ['All questions', function () { return true; }], wrong: ['Wrong or not answered', function (q) { return !isRight(q, r.picks[q.id]); }],
      flagged: ['Flagged', function (q) { return r.flags[q.id]; }], right: ['Right', function (q) { return isRight(q, r.picks[q.id]); }]
    };
    var kind = h('select', { id: 'kind', onchange: fill }, Object.keys(kinds).map(function (k) { return h('option', { value: k }, kinds[k][0] + ' (' + qs.filter(kinds[k][1]).length + ')'); }));
    var dom = h('select', { id: 'dom', onchange: fill }, h('option', { value: '0' }, 'All domains'), Object.keys(DOMAINS).map(function (d) { return h('option', { value: d }, d + '. ' + DOMAINS[d][0]); }));
    function fill() {
      var some = qs.map(function (q, i) { return [q, i]; }).filter(function (x) { return kinds[kind.value][1](x[0]) && (dom.value === '0' || x[0].task[0] === dom.value); });
      list.textContent = ''; found.textContent = some.length ? 'Showing ' + plural(some.length, 'question') + '.' : 'No questions match these filters.';
      some.forEach(function (x) {
        var q = x[0], p = r.picks[q.id] || [], ok = isRight(q, p), d;
        d = h('details', { ontoggle: function () { if (d.open && d.children.length === 1) d.appendChild(explained(q, p)); } },
          h('summary', {}, h('span', { cls: 'mark ' + (ok ? 'ok' : 'no') }, Pics.icon(ok ? 'check' : 'x')),
            h('span', {}, h('span', { cls: 'quiet' }, 'Question ' + (x[1] + 1) + ', ' + (ok ? 'right' : p.length ? 'wrong' : 'not answered') + (r.flags[q.id] ? ', flagged' : '')), h('span', { cls: 'stem' }, q.q))));
        list.appendChild(d);
      });
    }
    show(EXAMS[id] + ' results', [
      h('div', { cls: 'intro' }, h('p', { cls: 'quiet' }, EXAMS[id] + (r.timeUp ? '. Time ran out, so the exam was handed in for you.' : '')),
        h('h1', {}, r.right + ' of ' + qs.length + ' right'),
        h('p', { cls: 'lead' }, 'That is ' + score + '%, in ' + plural(Math.max(1, Math.round(r.used / 60000)), 'minute') + '.'),
        h('p', { cls: 'quiet' }, 'AWS passes at 700 on a scale from 100 to 1,000. It does not publish how marks turn into that score, so use this percentage as a guide only. A question that needs two answers counts only if both are right.'),
        h('div', { cls: 'actions' }, button('Practise domain ' + low.d, function () { state.spot.only = false; state.spot.domain = low.d; deal(); go('#/spot'); }), button('Start again', function () { begin(id); }, 'plain'))),
      h('section', { 'aria-labelledby': 'by' }, h('h2', { id: 'by' }, 'Results by domain'),
        h('table', { cls: 'scores' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Domain'), h('th', { scope: 'col' }, 'Right'), h('th', { scope: 'col' }, 'Score'))),
          h('tbody', {}, rows.map(function (x) {
            var p = percent(x.right, x.all);
            return h('tr', {}, h('th', { scope: 'row' }, x.d + '. ' + DOMAINS[x.d][0], h('span', { cls: 'track', 'aria-hidden': 'true' }, h('span', { cls: 'fill', style: 'width:' + p + '%' }))), h('td', {}, x.right + ' of ' + x.all), h('td', {}, p + '%'));
          })))),
      h('section', { 'aria-labelledby': 'rev' }, h('h2', { id: 'rev' }, 'Review'),
        h('div', { cls: 'filters' }, h('div', {}, h('label', { for: 'kind' }, 'Show'), kind), h('div', {}, h('label', { for: 'dom' }, 'Domain'), dom),
          button('Open all', function () {
            var open = this.textContent === 'Open all';
            list.querySelectorAll('details').forEach(function (d) { d.open = open; });
            this.textContent = open ? 'Close all' : 'Open all';
          }, 'plain')), found, list)
    ]);
    fill();
  }

  /* Spot check */
  function deal() {
    var s = state.spot;
    var pool = (cache.s || []).filter(function (q) { return (s.domain === '0' || q.task[0] === s.domain) && (!s.only || s.missed.indexOf(q.id) > -1); }).map(function (q) { return q.id; });
    s.queue = shuffle(pool.filter(function (i) { return !s.seen[i]; })).concat(shuffle(pool.filter(function (i) { return s.seen[i]; })));
    s.at = 0; s.picks = []; s.checked = false; s.right = 0; save();
  }
  function spot(qs) {
    var s = state.spot, by = {}, place = h('div', { cls: 'question' }), missed = h('div'), current;
    qs.forEach(function (q) { by[q.id] = q; });
    if (!s.queue.length) deal();
    var dom = h('select', { id: 'dom', onchange: function () { s.domain = dom.value; deal(); paint(); } }, h('option', { value: '0' }, 'All domains'),
      Object.keys(DOMAINS).map(function (d) { return h('option', { value: d }, d + '. ' + DOMAINS[d][0]); }));
    var which = h('select', { id: 'which', onchange: function () { s.only = which.value === 'missed'; deal(); paint(); } }, h('option', { value: 'all' }, 'All questions'), h('option', { value: 'missed' }, 'Missed questions'));

    function next() { s.at++; s.picks = []; s.checked = false; save(); paint(true); }
    function check() {
      var q = by[s.queue[s.at]], ok;
      if (s.picks.length < q.pick) { var t = document.getElementById('hint'); t.textContent = q.pick > 1 ? 'Choose ' + WORDS[q.pick] + ' answers first.' : 'Choose an answer first.'; say(t.textContent); return; }
      ok = isRight(q, s.picks); s.checked = true; s.seen[q.id] = ok ? 1 : 2; if (ok) s.right = (s.right || 0) + 1;
      s.missed = s.missed.filter(function (i) { return i !== q.id; }); if (!ok) s.missed.push(q.id);
      save(); paint(true);
    }
    function retry(ids) { s.only = true; s.domain = '0'; deal(); if (ids) s.queue = ids; save(); paint(true); }
    function paint(focus) {
      var q = by[s.queue[s.at]], n = s.queue.length, body, ok;
      dom.value = s.domain; which.value = s.only ? 'missed' : 'all'; current = null; place.textContent = '';
      if (!n) body = [h('h2', {}, 'Nothing to retry'), h('p', {}, 'Questions you get wrong appear here until you answer them correctly.'),
        h('div', { cls: 'actions' }, button('See all questions', function () { s.only = false; s.domain = '0'; deal(); paint(true); }))];
      else if (!q) body = [h('h2', {}, 'You have finished this set'), h('p', {}, 'You got ' + (s.right || 0) + ' of ' + n + ' right.'),
        h('div', { cls: 'actions' }, s.missed.length > 0 && button('Retry ' + plural(s.missed.length, 'missed question'), function () { retry(); }), button('Start another round', function () { s.only = false; deal(); paint(true); }, s.missed.length ? 'plain' : ''))];
      else if (s.checked) {
        ok = isRight(q, s.picks);
        body = [h('p', { cls: 'quiet' }, 'Question ' + (s.at + 1) + ' of ' + n), h('p', { cls: 'asked' }, q.q),
          h('div', { cls: 'verdict' }, h('h2', {}, h('span', { cls: 'mark ' + (ok ? 'ok' : 'no') }, Pics.icon(ok ? 'check' : 'x')), ok ? 'Correct' : 'Not quite'), button('Next question', next)),
          explained(q, s.picks), h('div', { cls: 'actions' }, button('Next question', next))];
      } else {
        current = choices(q, s.picks, function (p) { s.picks = p; save(); });
        body = h('form', { onsubmit: function (e) { e.preventDefault(); check(); } }, h('p', { cls: 'quiet', tabindex: '-1' }, 'Question ' + (s.at + 1) + ' of ' + n + (s.at ? '. ' + (s.right || 0) + ' right so far.' : '')), current.node,
          h('div', { cls: 'actions' }, h('button', { type: 'submit', cls: 'button' }, 'Check answer'), button('Skip', next, 'plain')));
      }
      add(place, body); list();
      if (focus) { var t = place.querySelector('h2') || place.querySelector('p'); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); if (place.getBoundingClientRect().top < 0) place.scrollIntoView(); }
    }
    function list() {
      missed.textContent = '';
      add(missed, [h('h2', { id: 'miss' }, 'Retry list'), s.missed.length ? [
        h('p', { cls: 'quiet' }, plural(s.missed.length, 'question') + ' to retry. A question leaves the list when you get it right.'),
        h('div', { cls: 'actions' }, button('Retry all', function () { retry(); }, 'plain')),
        h('ul', { cls: 'missed' }, s.missed.map(function (i) { return h('li', {}, h('button', { type: 'button', onclick: function () { retry([i]); } }, by[i].q), h('span', { cls: 'quiet' }, 'Domain ' + by[i].task[0])); }))
      ] : h('p', { cls: 'quiet' }, 'Questions you get wrong will be listed here.')]);
    }
    show('Spot check', [h('div', { cls: 'spot-top' }, h('h1', {}, 'Spot check'), h('div', { cls: 'filters' }, h('div', {}, h('label', { for: 'dom' }, 'Domain'), dom), h('div', {}, h('label', { for: 'which' }, 'Show'), which))), place, h('section', { 'aria-labelledby': 'miss' }, missed)]);
    paint();
    onKey = function (k) {
      if (current && LETTERS.toLowerCase().indexOf(k) > -1) current.press(LETTERS.toLowerCase().indexOf(k));
      else if (k === 'n' && by[s.queue[s.at]] && s.checked) next(); else return false;
      return true;
    };
  }

  /* Routes */
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    var p = location.hash.replace(/^#\/?/, '').split('/'), mine = ++turn, name = p[0] === 'spot' ? 's' : EXAMS[p[1]] ? p[1] : null;
    if (stop) { stop(); stop = null; }
    onKey = null; if (box.open) box.close();
    document.querySelectorAll('[data-nav]').forEach(function (a) { if ((a.dataset.nav === 'spot') === (p[0] === 'spot')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!name) { home(); return; }
    load(name).then(function (qs) {
      if (mine !== turn) return;
      if (p[0] === 'spot') spot(qs); else if (p[0] === 'results') results(p[1], qs); else exam(p[1], qs);
    }).catch(function () {
      if (mine === turn) show('Problem', [h('h1', {}, 'The questions did not load'), h('p', {}, 'Check your connection and try again. Your saved answers are safe.'), h('div', { cls: 'actions' }, button('Try again', route))]);
    });
  }
  document.querySelector('.skip').addEventListener('click', function (e) { e.preventDefault(); main.focus(); });
  document.addEventListener('keydown', function (e) {
    if (!state.keys || !onKey || box.open || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (onKey(e.key.toLowerCase())) e.preventDefault();
  });
  addEventListener('hashchange', route);
  state = read(); save(); route();
})();
