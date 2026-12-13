// EasyGym app: hash router and views. All content comes from /data; nothing is sent anywhere.
import { MUSCLES, EQUIPMENT, LEVELS } from '../data/muscles.js';
import { EXERCISES } from '../data/exercises.js';
import { PLANS } from '../data/plans.js';
import { BASICS, DISCLAIMER } from '../data/basics.js';
import { renderPoses, frameBox, drawFrame, lerpPose, viewBox } from './figure.js';
import { PARTS } from '../data/parts.js';
import { PATTERNS, LOWER_FIRST, TEMPO } from '../data/extras.js';
import { bodyMapSVG } from './bodymap.js';
import { filterExercises, sortExercises, repTable, byId, parseRoute } from './logic.js';

const M = byId(MUSCLES), X = byId(EXERCISES), EQ = byId(EQUIPMENT), LV = byId(LEVELS);
const PART = Object.fromEntries(Object.entries(PARTS).flatMap(([m, ps]) => ps.map((p) => [p.id, { ...p, muscle: m }])));
const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const state = { view: 'front', equipment: [], level: [], q: '' };

// Small caches so illustrations are drawn once.
const thumbCache = new Map();
function thumb(ex) {
  if (!thumbCache.has(ex.id)) thumbCache.set(ex.id, renderPoses([ex.poses[ex.poses.length - 1]], ex.hl || ex.muscle, { title: ex.name })[0]);
  return thumbCache.get(ex.id);
}

const tag = (cls, text) => `<span class="tag ${cls}">${esc(text)}</span>`;
const levelTag = (l) => tag(`lv-${l}`, LV[l].name);
const equipTag = (e) => tag('eq', EQ[e].name);

function exCard(ex, extra = '') {
  return `<a class="ex-card" href="#/exercise/${ex.id}">
    <div class="ex-thumb" aria-hidden="true">${thumb(ex)}</div>
    <div class="ex-body"><div class="ex-name">${esc(ex.name)}</div>
      <div class="tags">${equipTag(ex.equipment)}${levelTag(ex.level)}</div>${extra}</div></a>`;
}

function setTitle(t) { document.title = t ? `${t} · EasyGym` : 'EasyGym: your pocket gym guide'; }

// ---------------- views ----------------
function home() {
  setTitle('');
  const shown = MUSCLES.filter((m) => m.view === state.view || ['shoulders', 'forearms', 'calves'].includes(m.id));
  return `
  <section class="hero">
    <h1>What do you want to train today?</h1>
    <p>Tap a muscle to see exercises, correct posture and how many reps to do.</p>
  </section>
  <div class="seg" role="tablist" aria-label="Body view">
    <button role="tab" aria-selected="${state.view === 'front'}" data-view="front">Front</button>
    <button role="tab" aria-selected="${state.view === 'back'}" data-view="back">Back</button>
  </div>
  <div class="map-wrap">${bodyMapSVG(state.view)}</div>
  <h2 class="sec">All muscle groups</h2>
  <div class="chips-grid">${MUSCLES.map((m) => `<a class="mchip${shown.includes(m) ? '' : ' dim'}" href="#/muscle/${m.id}">${esc(m.name)}</a>`).join('')}</div>
  <div class="quick">
    <a class="qcard" href="#/plans"><b>Starter plans</b><span>Ready-made weekly routines for every level</span></a>
    <a class="qcard" href="#/library"><b>Exercise library</b><span>${EXERCISES.length} exercises: filter by your equipment</span></a>
    <a class="qcard" href="#/basics"><b>Gym basics</b><span>Warm-up, choosing a weight, progress, recovery</span></a>
  </div>`;
}

function muscle(id) {
  const m = M[id];
  if (!m) return notFound();
  setTitle(m.name);
  const list = sortExercises(filterExercises(EXERCISES, { muscle: id }));
  return `
  <nav class="crumbs"><a href="#/">Home</a> › ${esc(m.name)}</nav>
  <h1>${esc(m.name)}</h1>
  <p class="latin">${esc(m.latin)}</p>
  <p>${esc(m.what)}</p>
  <div class="tip"><b>Coach tip:</b> ${esc(m.tip)}</div>
  <h2 class="sec">The muscles inside ${esc(m.name.toLowerCase())}</h2>
  <div class="parts">${(PARTS[id] || []).map((p) => {
    const best = sortExercises(EXERCISES.filter((e) => (e.targets || [])[0] === p.id));
    const also = best.length ? [] : sortExercises(EXERCISES.filter((e) => (e.targets || []).slice(0, 2).includes(p.id)));
    const picks = (best.length ? best : also).slice(0, 4);
    return `<section class="part"><h3>${esc(p.name)}</h3><p class="sci">${esc(p.sci)}</p><p>${esc(p.what)}</p>
      ${picks.length ? `<p class="best"><b>${best.length ? 'Best for it' : 'Also trains it'}:</b> ${picks.map((e) => `<a href="#/exercise/${e.id}">${esc(e.name)}</a>`).join(' · ')}</p>` : ''}</section>`;
  }).join('')}</div>
  <h2 class="sec">${list.length} exercises</h2>
  <div class="ex-list">${list.map((e) => exCard(e)).join('')}</div>`;
}

function exercise(id) {
  const ex = X[id];
  if (!ex) return notFound();
  setTitle(ex.name);
  const m = M[ex.muscle];
  const svgs = renderPoses(ex.poses, ex.hl || ex.muscle, { title: ex.name });
  const labels = svgs.length > 1 ? ['Start', 'End'] : ['Hold'];
  const targets = (ex.targets || []).map((t) => PART[t]).filter(Boolean);
  const variants = ex.pattern ? sortExercises(EXERCISES.filter((e) => e.pattern === ex.pattern && e.id !== ex.id)) : [];
  const rows = repTable(ex);
  const breathing = ex.breathing || (ex.type === 'time'
    ? 'Breathe slowly and steadily; never hold your breath.'
    : 'Breathe out as you lift or push (the hard part); breathe in as you lower.');
  const related = sortExercises(EXERCISES.filter((e) => e.muscle === ex.muscle && e.id !== ex.id && e.pattern !== ex.pattern)).slice(0, 4);
  return `
  <nav class="crumbs"><a href="#/">Home</a> › <a href="#/muscle/${m.id}">${esc(m.name)}</a> › ${esc(ex.name)}</nav>
  <h1>${esc(ex.name)}</h1>
  <div class="tags">${equipTag(ex.equipment)}${levelTag(ex.level)}${tag('kind', ex.kind === 'compound' ? 'Compound' : 'Isolation')}</div>
  <p class="lead">${esc(ex.summary)}</p>
  <div class="player" id="player" data-ex="${ex.id}">
    ${ex.media ? `<video src="${esc(ex.media)}" autoplay loop muted playsinline aria-label="${esc(ex.name)} demonstration"></video>` :
      `<svg id="stage" viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(ex.name)}: animated demonstration"></svg>`}
    ${ex.poses.length > 1 && !ex.media ? `<div class="phase" id="phase" aria-live="off"></div>
      <button class="pp" id="pp" type="button" aria-label="Pause animation">❚❚</button>` : ''}
  </div>
  ${svgs.length > 1 ? `<div class="poses small">${svgs.map((s, i) => `<figure>${s}<figcaption>${labels[i]}</figcaption></figure>`).join('')}</div>` : ''}
  <p class="hint"><span class="dot"></span> Red = main muscle working. ${ex.secondary.length ? `Also works: ${ex.secondary.map((s) => esc(M[s]?.name || s)).join(', ')}.` : ''}</p>
  ${targets.length ? `<div class="focus"><div><span class="fl">Main focus</span><a class="fchip main" href="#/muscle/${targets[0].muscle}">${esc(targets[0].name)}</a></div>
    ${targets.length > 1 ? `<div><span class="fl">Also</span>${targets.slice(1).map((t) => `<a class="fchip" href="#/muscle/${t.muscle}">${esc(t.name)}</a>`).join('')}</div>` : ''}</div>` : ''}
  <h2 class="sec">How to do it</h2>
  <ol class="cues">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
  ${ex.tips?.length ? `<h2 class="sec">Pro tips</h2><ul class="tips">${ex.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
  <h2 class="sec">Sets, reps and rest</h2>
  <div class="table-wrap"><table class="reps"><thead><tr><th>Goal</th><th>Sets</th><th>${ex.type === 'time' ? 'Time' : 'Reps'}</th><th>Rest</th></tr></thead>
  <tbody>${rows.map((r) => `<tr><td>${esc(r.goal)}</td><td>${esc(r.sets)}</td><td>${esc(r.reps)}</td><td>${esc(r.rest)}</td></tr>`).join('')}</tbody></table></div>
  <p class="hint">Pick a weight that leaves 1–3 reps "in the tank" at the end of each set. <a href="#/basics">How to choose a weight</a></p>
  <h2 class="sec">Common mistakes</h2>
  <ul class="mistakes">${ex.mistakes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
  <div class="info"><b>Breathing:</b> ${esc(breathing)}</div>
  <div class="info warn"><b>Safety:</b> ${esc(ex.safety)}</div>
  ${ex.advanced ? `<div class="info adv"><b>Advanced:</b> ${esc(ex.advanced)}</div>` : ''}
  ${variants.length ? `<h2 class="sec">Same movement, other equipment</h2>
    <p class="hint">${esc(PATTERNS[ex.pattern])}: pick whichever your gym has free.</p>
    <div class="ex-list">${variants.map((e) => exCard(e)).join('')}</div>` : ''}
  ${related.length ? `<h2 class="sec">More ${esc(m.name.toLowerCase())} exercises</h2><div class="ex-list">${related.map((e) => exCard(e)).join('')}</div>` : ''}`;
}

function chips(group, items, selected) {
  return items.map((it) => `<button class="chip" data-group="${group}" data-id="${it.id}" aria-pressed="${selected.includes(it.id)}">${esc(it.name)}</button>`).join('');
}

function library() {
  setTitle('Exercise library');
  return `
  <h1>Exercise library</h1>
  <label class="search"><span class="sr-only">Search exercises</span>
    <input id="q" type="search" placeholder="Search: e.g. squat, chest, cable" value="${esc(state.q)}" autocomplete="off"></label>
  <div class="filters" aria-label="Equipment">${chips('equipment', EQUIPMENT, state.equipment)}</div>
  <div class="filters" aria-label="Level">${chips('level', LEVELS, state.level)}</div>
  <p class="count" id="count" aria-live="polite"></p>
  <div class="ex-list" id="results"></div>`;
}

function renderResults() {
  const list = sortExercises(filterExercises(EXERCISES, state));
  const res = document.getElementById('results');
  if (!res) return;
  document.getElementById('count').textContent = `${list.length} exercise${list.length === 1 ? '' : 's'}`;
  res.innerHTML = list.length ? list.map((e) => exCard(e, `<div class="sub">${esc(M[e.muscle].name)}</div>`)).join('')
    : '<p class="empty">No exercises match. Try removing a filter.</p>';
}

function plans() {
  setTitle('Starter plans');
  return `
  <h1>Starter plans</h1>
  <p>Pick the plan that matches your experience. Each exercise links to its how-to page.</p>
  <div class="plan-list">${PLANS.map((p) => `
    <a class="plan-card" href="#/plan/${p.id}"><div class="tags">${levelTag(p.level)}${tag('eq', `${p.days} days/week`)}</div>
      <b>${esc(p.name)}</b><span>${esc(p.goal)}</span></a>`).join('')}</div>`;
}

function plan(id) {
  const p = PLANS.find((x) => x.id === id);
  if (!p) return notFound();
  setTitle(p.name);
  return `
  <nav class="crumbs"><a href="#/plans">Plans</a> › ${esc(p.name)}</nav>
  <h1>${esc(p.name)}</h1>
  <div class="tags">${levelTag(p.level)}${tag('eq', `${p.days} days/week`)}</div>
  <p class="lead">${esc(p.goal)}</p>
  <div class="info"><b>How to run it:</b> ${esc(p.howTo)}</div>
  ${p.schedule.map((d) => `
    <section class="day"><h2 class="sec">${esc(d.name)}</h2>
    <ol class="day-list">${d.items.map(([eid, dose]) => {
      const e = X[eid];
      return `<li><a href="#/exercise/${eid}"><span class="dl-thumb" aria-hidden="true">${thumb(e)}</span>
        <span class="dl-name">${esc(e.name)}<small>${esc(M[e.muscle].name)} · ${esc(EQ[e.equipment].name)}</small></span>
        <span class="dl-dose">${esc(dose)}</span></a></li>`;
    }).join('')}</ol></section>`).join('')}`;
}

function basics() {
  setTitle('Gym basics');
  return `
  <h1>Gym basics</h1>
  <p>Read this once. It will make every workout safer and more effective.</p>
  ${BASICS.map((b) => `<section class="basic${b.advanced ? ' adv' : ''}"><h2 class="sec">${esc(b.title)}</h2>
    <ul>${b.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section>`).join('')}`;
}

function about() {
  setTitle('About & disclaimer');
  return `
  <h1>About EasyGym</h1>
  <p>EasyGym is a free pocket guide to muscles, exercises, posture and reps. It works offline once loaded, and you can add it to your home screen.</p>
  <h2 class="sec">Disclaimer</h2>
  <div class="info warn">${esc(DISCLAIMER)}</div>
  <h2 class="sec">Privacy</h2>
  <p>EasyGym collects no personal data. Nothing you do here leaves your phone.</p>
  <p class="hint">Version 0.1 (MVP 1). Illustrations are original and drawn by the app.</p>`;
}

function notFound() {
  setTitle('Not found');
  return `<h1>Page not found</h1><p><a href="#/">Go to the home page</a></p>`;
}

// ---------------- animated player ----------------
let anim = null;
const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
function mountPlayer() {
  const host = document.getElementById('player');
  if (!host) return;
  const ex = X[host.dataset.ex];
  const stage = document.getElementById('stage');
  if (!stage) return;
  const box = frameBox(ex.poses, ex.hl || ex.muscle);
  stage.setAttribute('viewBox', viewBox(box));
  if (ex.poses.length < 2) { stage.innerHTML = drawFrame(ex.poses[0], ex.hl || ex.muscle, box); return; }
  const [a, b] = ex.poses;
  const [up, down] = TEMPO[ex.id] || [1, 2];
  const lowerFirst = LOWER_FIRST.has(ex.id);
  const walk = ex.id === 'farmers-walk';
  // timeline: hold, move to end pose, hold, move back
  const d1 = lowerFirst ? down : up, d2 = lowerFirst ? up : down;
  const lbl = (isLift, d) => (walk ? 'Step' : isLift ? `Lift · ${d} s` : `Lower slowly · ${d} s`);
  const segs = [
    { d: 0.45, from: 0, to: 0, label: 'Start' },
    { d: d1, from: 0, to: 1, label: lbl(!lowerFirst, d1) },
    { d: 0.45, from: 1, to: 1, label: lowerFirst ? 'Bottom' : 'Squeeze' },
    { d: d2, from: 1, to: 0, label: lbl(lowerFirst, d2) },
  ];
  const total = segs.reduce((s, x) => s + x.d, 0);
  const phase = document.getElementById('phase');
  const btn = document.getElementById('pp');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { t: 0, last: null, playing: !reduce, raf: 0, shown: '' };
  const frame = (k) => { stage.innerHTML = drawFrame(lerpPose(a, b, k), ex.hl || ex.muscle, box); };
  const at = (t) => {
    let acc = 0;
    for (const s of segs) {
      if (t < acc + s.d) { const x = (t - acc) / s.d; return { k: s.from + (s.to - s.from) * ease(x), label: s.label }; }
      acc += s.d;
    }
    return { k: 0, label: segs[0].label };
  };
  const tick = (now) => {
    if (!state.playing) return;
    if (state.last != null) state.t = (state.t + (now - state.last) / 1000) % total;
    state.last = now;
    const { k, label } = at(state.t);
    frame(k);
    if (label !== state.shown) { phase.textContent = label; state.shown = label; }
    state.raf = requestAnimationFrame(tick);
  };
  const setPlaying = (p) => {
    state.playing = p; state.last = null;
    btn.textContent = p ? '❚❚' : '▶';
    btn.setAttribute('aria-label', p ? 'Pause animation' : 'Play animation');
    if (p) state.raf = requestAnimationFrame(tick); else cancelAnimationFrame(state.raf);
  };
  btn.addEventListener('click', () => setPlaying(!state.playing));
  frame(0); phase.textContent = reduce ? 'Press play to see the movement' : 'Start';
  setPlaying(!reduce);
  anim = () => cancelAnimationFrame(state.raf);
}

// ---------------- router ----------------
const ROUTES = { home, muscle, exercise, library, plans, plan, basics, about };

function render() {
  const r = parseRoute(location.hash);
  const view = ROUTES[r.name] || notFound;
  if (anim) { anim(); anim = null; }
  app.innerHTML = view(r.id);
  if (r.name === 'exercise') mountPlayer();
  document.querySelectorAll('.tabbar a').forEach((a) => {
    const target = a.getAttribute('href').replace('#/', '') || 'home';
    const active = target === r.name || (target === 'home' && ['muscle', 'exercise'].includes(r.name)) || (target === 'plans' && r.name === 'plan');
    a.setAttribute('aria-current', active ? 'page' : 'false');
  });
  if (r.name === 'library') renderResults();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

app.addEventListener('click', (ev) => {
  const v = ev.target.closest('[data-view]');
  if (v) { state.view = v.dataset.view; render(); return; }
  const c = ev.target.closest('.chip');
  if (c) {
    const arr = state[c.dataset.group];
    const i = arr.indexOf(c.dataset.id);
    if (i >= 0) arr.splice(i, 1); else arr.push(c.dataset.id);
    c.setAttribute('aria-pressed', String(i < 0));
    renderResults();
  }
});
app.addEventListener('input', (ev) => {
  if (ev.target.id === 'q') { state.q = ev.target.value; renderResults(); }
});
window.addEventListener('hashchange', render);

// ---------------- disclaimer (first visit) ----------------
function disclaimerOnce() {
  let seen = false;
  try { seen = localStorage.getItem('eg-disclaimer') === '1'; } catch { /* storage blocked */ }
  if (seen) return;
  const dlg = document.getElementById('disclaimer');
  dlg.querySelector('p').textContent = DISCLAIMER;
  dlg.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem('eg-disclaimer', '1'); } catch { /* ignore */ }
    dlg.close();
  });
  dlg.showModal();
}

// ---------------- offline support ----------------
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

render();
disclaimerOnce();
