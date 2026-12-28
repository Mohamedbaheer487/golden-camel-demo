/* Golden Camel website */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WA = '201070001622', still = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = matchMedia('(max-width:820px)');
const LC = { en: 'en-GB', ar: 'ar-EG-u-nu-latn', de: 'de-DE', fr: 'fr-FR' };
let lang = (() => { const q = new URLSearchParams(location.search).get('lang'); if (LC[q]) return q; try { const s = localStorage.getItem('gc.lang'); if (LC[s]) return s; } catch (e) { } return 'en'; })();
const li = () => LANGS.findIndex(l => l[0] === lang), rtl = () => lang === 'ar', clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = x => x * x * (3 - 2 * x), part = (p, a, b) => ease(clamp((p - a) / (b - a)));
const t = (k, v) => { let s = (TX[k] || [k])[li()] ?? TX[k]?.[0] ?? k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
const place = v => PLACES[v] ? PLACES[v][li()] : v || '', wa = m => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
const fmt = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(LC[lang], o).format(new Date(d + 'T12:00'));
const pic = (n, sizes, alt = '', eager) => `<img src="img/${n}-m.webp" srcset="img/${n}-s.webp 640w, img/${n}-m.webp 1200w${WIDE[n] ? `, img/${n}.webp ${WIDE[n]}w` : ''}" sizes="${sizes}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
const WIDE = Object.fromEntries('view cullinan flowers pyramid row vault villa plane giza terrace gem gemx nile nilep old'.split(' ').map(n => [n, { view: 1440, villa: 1440, nilep: 1600 }[n] || 2200]));
const SHOT = { air: 'bags', jet: 'plane', hour: 'view', city: 'cullinan', event: 'flowers', tour: 'pyramid', group: 'row', guard: 'vault', rent: 'villa' }, serv = () => DB.SERV.filter(s => DB.s.serv[s]), cars = () => DB.CARS.filter(c => DB.set(c.id).on);

/* ---------- a film the scroll plays: still frames on a canvas ---------- */
class Film {
  constructor(c, path, n, fy) { this.c = c; this.x = c.getContext('2d'); this.path = path; this.n = n; this.fy = fy; this.im = []; this.f = -1; this.want = 0; }
  one(i) { return new Promise(r => { const m = new Image(); m.decoding = 'async'; m.onload = () => { this.im[i] = m; if (Math.abs(this.want - i) < 9) this.f = -1; this.draw(this.want); r(); }; m.onerror = r; m.src = this.path + i + '.webp'; }); }
  async load(from = 0) { if (this.on) return; this.on = 1; const q = [...new Set([from, this.n - 1, ...[16, 8, 4, 2, 1].flatMap(s => Array.from({ length: Math.ceil(this.n / s) }, (_, k) => k * s))])]; await this.one(q.shift()); const run = async () => { while (q.length) await this.one(q.shift()); }; await Promise.all(Array.from({ length: 6 }, run)); }
  size() { const r = this.c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, phone.matches ? 1.5 : 1.25); if (!r.width) return; this.c.width = Math.round(this.c.offsetWidth * k); this.c.height = Math.round(this.c.offsetHeight * k); this.f = -1; this.draw(this.want); }
  near(i) { for (let d = 0; d < this.n; d++) { if (this.im[i - d]) return this.im[i - d]; if (this.im[i + d]) return this.im[i + d]; } }
  draw(f, z = this.z || 1) {
    this.want = f; if (Math.round(f) === Math.round(this.f) && Math.abs(z - this.z) < .0004 && this.f >= 0) return; const a = Math.round(f), A = this.near(a); if (!A) return; this.f = f; this.z = z;
    const { x, c } = this, put = (m, o) => { const k = Math.max(c.width / m.naturalWidth, c.height / m.naturalHeight) * z, w = m.naturalWidth * k, h = m.naturalHeight * k, fy = typeof this.fy === 'function' ? this.fy(f / (this.n - 1)) : .5; x.globalAlpha = o; x.drawImage(m, (c.width - w) * .5, (c.height - h) * fy, w, h); };
    x.imageSmoothingQuality = 'high'; put(A, 1); x.globalAlpha = 1;
  }
}
let film, emb, intro = 0;

/* ---------- movement ---------- */
let lenis = null, ctx = null;
function motion() { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); if (still) return document.documentElement.classList.add('still'); if (!phone.matches) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(x => lenis.raf(x * 1000)); gsap.ticker.lagSmoothing(0); } }
const lines = el => { const w = (el.dataset.full = t(el.dataset.t)).split(/\s+/); el.innerHTML = w.map(x => `<span class="w">${esc(x)}</span>`).join(' '); const rows = []; let y = null; $$('.w', el).forEach(s => { if (y === null || Math.abs(s.offsetTop - y) > 6) { rows.push([]); y = s.offsetTop; } rows.at(-1).push(s.textContent); }); el.innerHTML = rows.map(r => `<span class="ln"><i>${esc(r.join(' '))}</i></span>`).join(' '); return $$('.ln>i', el); };
function reveals() {
  if (still) return; ctx?.revert?.();
  ctx = gsap.context(() => {
    $$('[data-rise]').forEach(e => gsap.from(lines(e), { yPercent: 114, duration: 1.2, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: e, start: 'top 87%', once: true } }));
    $$('[data-in]').forEach(e => gsap.from(e, { y: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } }));
    $$('[data-open]').forEach(e => gsap.fromTo(e, { clipPath: 'inset(16% 0 0 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } }));
    gsap.fromTo('.end-i img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });
}
const prog = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
let sm = 0, em = 0, di = -1;
const show = (e, o, y = 0) => { e.style.opacity = o; e.style.visibility = o < .01 ? 'hidden' : 'visible'; e.style.translate = `0 ${y}px`; };
function tick() {
  const H = $('#hero').getBoundingClientRect();
  if (H.bottom > -50 && !still) {
    const p = prog($('#hero')); sm += (p - sm) * (lenis ? 1 : .22); if (Math.abs(p - sm) < .0005) sm = p; const N = film.n - 1, base = 9 * intro;
    film.draw(clamp(base + (N - base) * clamp(sm / .64), 0, N), 1 + .16 * part(sm, .46, .78));
    const a = 1 - part(sm, .05, .2); show($('.ha'), a, -40 * (1 - a)); show($('#bar'), 1 - part(sm, .03, .13)); const g = 1 - part(sm, .5, .58); $$('#hm span').forEach((e, i) => { const o = part(sm, .19 + i * .08, .26 + i * .08); e.style.opacity = o * g; e.style.translate = `0 ${24 * (1 - o) - 30 * (1 - g)}px`; }); const c = part(sm, .66, .76); show($('#cab'), c); $('#cab img').style.transform = `scale(${1.2 - .2 * part(sm, .62, 1)})`; const h = part(sm, .74, .85); show($('.hb'), h, 40 * (1 - h));
  }
  const E = $('#emb').getBoundingClientRect(); if (E.top < innerHeight + 200 && E.bottom > -200) { emb.load(15); const q = still ? .5 : clamp((innerHeight - E.top) / (innerHeight + E.height)); em += (q - em) * .14; emb.draw(em * (emb.n - 1)); }
  const D = $('#day').getBoundingClientRect(); if (D.top < innerHeight && D.bottom > 0 && !still) { const p = prog($('#day')), n = 5, k = clamp(Math.floor(p * n * .999), 0, n - 1); $$('#dayl li').forEach((e, i) => e.style.setProperty('--k', clamp(p * n - i))); if (k !== di) dayTo(k); }
  requestAnimationFrame(tick);
}
const dayTo = k => { di = k; $$('#dayi>*').forEach((e, i) => e.classList.toggle('on', i === k)); $$('#dayl li').forEach((e, i) => e.classList.toggle('on', i === k)); };
const vis = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!still) v.play().catch(() => { }); } else if (v.src) v.pause(); }), { rootMargin: '160px' });

/* ---------- page ---------- */
let so = 'air', kind = 'all';
function text() {
  document.documentElement.lang = lang; document.documentElement.dir = rtl() ? 'rtl' : 'ltr';
  $('#langs').innerHTML = LANGS.map(l => `<li role="option" tabindex="0" data-l="${l[0]}" lang="${l[0]}" aria-selected="${l[0] === lang}">${l[1]}</li>`).join(''); $('#langn').textContent = LANGS[li()][1]; $('#mlang').innerHTML = LANGS.map(l => `<button data-l="${l[0]}" lang="${l[0]}" aria-pressed="${l[0] === lang}">${l[1]}</button>`).join('');
  $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $$('[data-ta]').forEach(e => e.setAttribute('aria-label', t(e.dataset.ta))); $$('a[data-wa]').forEach(a => { a.href = wa(t('wa.ask')); a.target = '_blank'; a.rel = 'noopener'; });
  $('#q-f').placeholder = t('bar.ph'); $('#pl').innerHTML = Object.values(PLACES).map(p => `<option value="${esc(p[li()])}">`).join(''); mine();
}
const offer = () => { const o = DB.s.offer, e = $('#ofr'); e.hidden = !o.on; e.textContent = t('offer', { n: o.n }); };
const mine = () => { offer(); let id; try { id = localStorage.getItem('gc.mine'); } catch (e) { } const b = id && DB.find(id), m = $('#mine'); m.hidden = !b; if (b) m.dataset.s = b.status; };
function services() {
  const L = serv(); if (!L.includes(so)) so = L[0]; const s = $('#q-s'), v = s.value; s.innerHTML = L.map(x => `<option value="${x}">${t('s.' + x)}</option>`).join(''); s.value = L.includes(v) ? v : L[0];
  $('#svi').innerHTML = L.map(x => pic(SHOT[x], '45vw').replace('<img', `<img data-k="${x}" class="${x === so ? 'on' : ''}"`)).join('');
  $('#svl').innerHTML = L.map(x => `<div class="sr1 ${x === so ? 'on' : ''}" data-s="${x}"><button type="button" aria-expanded="${x === so}">${t('s.' + x)}</button><div class="o"><div>${phone.matches ? pic(SHOT[x], '92vw') : ''}<p>${t('p.' + x)}</p><button type="button" class="btn gold" data-book="${x}">${t('serv.go')}</button></div></div></div>`).join('');
}
const pickS = x => { so = x; $$('.sr1').forEach(e => { const on = e.dataset.s === x; e.classList.toggle('on', on); $('button', e).setAttribute('aria-expanded', on); }); $$('#svi>*').forEach(e => e.classList.toggle('on', e.dataset.k === x)); };
const fit = c => t('c.fit', { g: c.g, b: c.b });
function fleet() {
  const K = ['all', 'sedan', 'suv', 'van', 'rare'].filter(k => k === 'all' || cars().some(c => c.k === k)); $('#chips').innerHTML = K.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${t('c.' + k)}</button>`).join('');
  $('#rail').innerHTML = cars().filter(c => kind === 'all' || c.k === kind).map(c => `<article class="cr"><div class="ph">${pic(c.id, '(max-width:820px) 78vw, 28vw', c.n)}</div><h3><bdi>${c.n}</bdi></h3><p>${fit(c)}</p><button type="button" class="tx" data-car="${c.id}">${t('c.go')}</button></article>`).join('');
}
const DAY = [['giza', 'giza'], ['terrace', 'terrace'], ['gemx', 'gem'], ['nile', 'nilep'], ['old', 'old']];
function days() { $('#dayi').innerHTML = DAY.map((d, i) => pic(d[phone.matches ? 1 : 0], '100vw', t('d' + (i + 1)))).join(''); $('#dayl').innerHTML = DAY.map((d, i) => `<li data-d="${i}"><h3>${t('d' + (i + 1))}</h3><p>${t('d' + (i + 1) + 'p')}</p></li>`).join(''); di = -1; if (still) dayTo(0); }
const revs = () => $('#revs').innerHTML = REVIEWS.map(r => `<blockquote class="rc"><p>${esc(r[1][li()])}</p><footer><cite style="font-style:normal" dir="auto">${esc(r[0])}</cite><span class="str" role="img" aria-label="${t('rev.s')}"></span></footer></blockquote>`).join('');
/* swipe, drag or press the arrows */
function rail(id, p, n) {
  const r = $(id); let x0, s0, mv = 0, on = 0; const step = d => r.scrollBy({ left: d * (rtl() ? -1 : 1) * r.firstElementChild.offsetWidth * (innerWidth > 1200 ? 2 : 1), behavior: 'smooth' }), end = () => { const a = Math.abs(r.scrollLeft), m = r.scrollWidth - r.clientWidth; $(p).disabled = a < 8; $(n).disabled = a > m - 8; };
  $(p).onclick = () => step(-1); $(n).onclick = () => step(1); r.addEventListener('scroll', end, { passive: true }); new ResizeObserver(end).observe(r); new MutationObserver(() => { r.scrollLeft = 0; end(); }).observe(r, { childList: true });
  r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; on = 1; mv = 0; x0 = e.clientX; s0 = r.scrollLeft; }); addEventListener('pointermove', e => { if (!on) return; const d = e.clientX - x0; if (Math.abs(d) > 6) { mv = 1; r.classList.add('drag'); } if (mv) r.scrollLeft = s0 - d; }); addEventListener('pointerup', () => { if (on) { on = 0; r.classList.remove('drag'); } }); r.addEventListener('click', e => { if (mv) { e.preventDefault(); e.stopPropagation(); mv = 0; } }, true); r.addEventListener('dragstart', e => e.preventDefault()); end();
}
const menu = on => { $('#menu').classList.toggle('on', on); $('#menu').inert = !on; $('#burger').setAttribute('aria-expanded', on); document.documentElement.classList.toggle('lock', on); on ? lenis?.stop() : lenis?.start(); };
function setLang(l) { lang = l; try { localStorage.setItem('gc.lang', l); } catch (e) { } menu(false); $('#langs').hidden = true; draw(); if (BK.open) BK.draw(); }
let last = 0; const head = () => { const y = scrollY, h = $('.top'), hero = $('#hero').offsetHeight; h.classList.toggle('solid', y > hero - innerHeight * .4); h.classList.toggle('away', y > last && y > innerHeight * .5 && !document.documentElement.classList.contains('lock')); const d = $('#day').getBoundingClientRect(), e = $('.end').getBoundingClientRect(); $('#mbar').classList.toggle('on', y > hero - innerHeight * .5 && !(d.top < innerHeight * .5 && d.bottom > innerHeight * .6) && e.top > innerHeight * .4); last = y; };
addEventListener('scroll', head, { passive: true });
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let x; if (x = q('[data-l]')) return setLang(x.dataset.l);
  if (q('#langb')) { const u = $('#langs'); u.hidden = !u.hidden; $('#langb').setAttribute('aria-expanded', !u.hidden); return; } $('#langs').hidden = true;
  if (q('#burger')) return menu(!$('#menu').classList.contains('on')); if (q('#menu a')) menu(false);
  if (x = q('[data-book]')) return BK.start({ svc: x.dataset.book || '' }); if (x = q('[data-car]')) return BK.start({ car: x.dataset.car }); if (q('#mine')) return BK.pass();
  if ((x = q('.sr1>button'))) return pickS(x.parentNode.dataset.s === so && phone.matches ? '' : x.parentNode.dataset.s);
  if (x = q('#chips button')) { kind = x.dataset.k; return fleet(); }
  if (x = q('#dayl li')) { const d = $('#day'), y = d.offsetTop + (d.offsetHeight - innerHeight) * ((+x.dataset.d + .35) / 5); return lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); }
  if ((x = q('a[href^="#"]'))) { const o = $(x.getAttribute('href')); if (o) { e.preventDefault(); lenis ? lenis.scrollTo(o, { duration: 1.6 }) : o.scrollIntoView({ behavior: 'smooth' }); } }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { $('#langs').hidden = true; menu(false); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('li[data-l]')) { e.preventDefault(); setLang(e.target.dataset.l); } });

/* ---------- booking: journey, car, details ---------- */
const BK = (() => {
  const D = $('#bk'); let s = 1, b, err = '';
  const F = { air: ['dir', 'air', 'other', 'date', 'time', 'guests', 'flight'], jet: ['from', 'to', 'date', 'time', 'guests', 'flight'], hour: ['from', 'hours', 'date', 'time', 'guests'], city: ['from', 'to', 'date', 'time', 'guests'], event: ['place', 'cars', 'date', 'time', 'guests', 'ex'], tour: ['from', 'guests', 'date', 'time'], group: ['from', 'to', 'date', 'time', 'guests', 'cars', 'ex'], guard: ['from', 'hours', 'date', 'time', 'guests'], rent: ['self', 'from', 'days', 'date', 'time', 'guests'] };
  const HRS = { air: 2, jet: 3, city: 6, event: 5, tour: 8, group: 8, rent: 24 }, len = () => ({ date: b.date, time: b.time, hours: HRS[b.svc] || b.hours, days: b.svc === 'rent' ? b.days : 0 });
  const nCars = () => F[b.svc].includes('cars') ? b.cars : 1, small = c => c.g * nCars() < b.guests, busy = c => DB.free(c.id, len()) < nCars();
  const show = () => { if (!D.open) { D.showModal(); lenis?.stop(); } }; D.addEventListener('close', () => { lenis?.start(); D.innerHTML = ''; });
  function start(o) { b = { svc: 'air', dir: 'in', air: 'cai', from: '', to: '', date: DB.day(1), time: '10:00', guests: 2, bags: 2, hours: 4, days: 2, cars: 1, flight: '', self: false, guard: false, flowers: false, car: '', name: '', phone: '', note: '' }; for (const k in o) if (o[k]) b[k] = o[k]; if (!serv().includes(b.svc)) b.svc = serv()[0]; base(); s = 1; err = ''; draw(); show(); $('.bb', D).scrollTop = 0; }
  const base = () => { if (b.svc === 'tour' && b.time === '10:00') b.time = '08:00'; if (b.svc === 'group' && b.cars < 2) b.cars = 2; if (b.svc === 'jet' && !b.from) b.from = place('cai'); };
  const inp = (k, ty, lab, x = '', w = '') => `<label class="fi ${w}"><span>${t(lab)}</span><input id="k-${k}" data-k="${k}" type="${ty}" value="${esc(b[k])}" ${x}></label>`, stp = (k, lab) => `<div class="fi"><span>${t(lab)}</span><div class="st"><button type="button" data-c="${k}" data-v="-1" aria-label="− ${t(lab)}">−</button><output>${b[k]}</output><button type="button" data-c="${k}" data-v="1" aria-label="+ ${t(lab)}">+</button></div></div>`;
  const two = (k, A) => `<div class="ch" style="grid-column:1/-1">${A.map(a => `<button type="button" data-two="${k}" data-v="${a[0]}" aria-pressed="${String(b[k]) === String(a[0])}">${t(a[1])}</button>`).join('')}</div>`, tick = (k, lab) => `<label><input type="checkbox" data-x="${k}" ${b[k] ? 'checked' : ''}>${t(lab)}</label>`;
  const field = { dir: () => two('dir', [['in', 'b.in'], ['out', 'b.out']]), air: () => `<label class="fi"><span>${t(b.dir === 'in' ? 'b.from' : 'b.to')}</span><select data-k="air">${['cai', 'spx'].map(a => `<option value="${a}" ${b.air === a ? 'selected' : ''}>${place(a)}</option>`).join('')}</select></label>`, other: () => inp(b.dir === 'in' ? 'to' : 'from', 'text', b.dir === 'in' ? 'b.to' : 'b.from', `list="pl" autocomplete="off" placeholder="${esc(t('bar.ph'))}"`), from: () => inp('from', 'text', 'b.from', `list="pl" autocomplete="off" placeholder="${esc(t('bar.ph'))}"`, ['tour', 'rent'].includes(b.svc) && b.svc === 'tour' ? '' : ''), to: () => inp('to', 'text', 'b.to', 'list="pl" autocomplete="off"'), place: () => inp('from', 'text', 'b.place', 'list="pl" autocomplete="off"'), date: () => inp('date', 'date', 'b.date', `min="${DB.day(0)}"`), time: () => inp('time', 'time', 'b.time', 'step="900"'), guests: () => stp('guests', 'b.guests'), hours: () => stp('hours', 'b.hours'), days: () => stp('days', 'b.days'), cars: () => stp('cars', 'b.cars'), flight: () => inp('flight', 'text', 'b.flight', 'dir="ltr" autocomplete="off" autocapitalize="characters" placeholder="MS986"'), self: () => two('self', [[false, 'b.chauf'], [true, 'b.self']]), ex: () => `<div class="tk">${b.svc === 'event' ? tick('flowers', 'b.flow') : ''}${tick('guard', 'b.guard')}</div>` };
  const routeOf = n => n.to ? `${place(n.from)} ${rtl() ? '←' : '→'} ${place(n.to)}` : place(n.from), carName = id => id === 'any' ? t('b.any') : DB.car(id)?.n || '';
  const flat = () => { const o = { ...b }; if (b.svc === 'air') { o.out = b.dir === 'out' ? 1 : 0; if (b.dir === 'in') o.from = b.air; else o.to = b.air; } if (!['air', 'jet', 'city', 'group'].includes(b.svc)) o.to = ''; return o; };
  const keyOf = v => Object.keys(PLACES).find(k => PLACES[k].includes(v)) || v;
  function draw() {
    if (s === 9) return pass(); grab(); const img = s > 1 && b.car && b.car !== 'any' ? b.car : SHOT[b.svc];
    const body = { 1: () => `<div class="ch" role="group" aria-label="${t('bar.what')}">${serv().map(x => `<button type="button" data-svc="${x}" aria-pressed="${x === b.svc}">${t('s.' + x)}</button>`).join('')}</div><div class="gr">${F[b.svc].map(f => field[f]()).join('')}</div>`,
      2: () => `<div class="cg">${cars().sort((x, y) => (small(x) || busy(x)) - (small(y) || busy(y))).map(c => { const no = small(c) ? t('b.too', { n: b.guests }) : busy(c) ? t('b.busy') : ''; return `<button type="button" data-pick="${c.id}" ${no ? 'disabled' : ''} aria-pressed="${b.car === c.id}">${pic(c.id, '(max-width:820px) 45vw, 280px', '', 1)}<span><b><bdi>${c.n}</bdi></b><small>${no || fit(c)}</small></span></button>`; }).join('')}<button type="button" class="any" data-pick="any" aria-pressed="${b.car === 'any'}"><span><b>${t('b.any')}</b><small>${t('b.anyp')}</small></span></button></div>`,
      3: () => `<div class="gr">${inp('name', 'text', 'b.name', 'autocomplete="name"', 'w')}${inp('phone', 'tel', 'b.wa', `dir="ltr" inputmode="tel" autocomplete="tel" placeholder="${{ en: '+44', ar: '+20', de: '+49', fr: '+33' }[lang]}"`, 'w')}<label class="fi w"><span>${t('b.note')}</span><textarea data-k="note" rows="3">${esc(b.note)}</textarea></label></div><p class="pay">${t('b.pay')}</p>` }[s]();
    const f = flat(); const keep = $('.bb', D)?.scrollTop || 0;
    D.className = 'bk'; D.innerHTML = `<aside class="bs">${pic(img, '36vw', '', 1)}<div><h3>${s > 1 && b.car ? (b.car === 'any' ? t('b.any') : `<span dir="ltr">${esc(carName(b.car))}</span>`) : t('s.' + b.svc)}</h3>${s > 1 ? `<p>${esc(fmt(b.date))}, <span dir="ltr">${b.time}</span></p><p>${esc(routeOf(f))}</p>` : ''}</div></aside><form class="bm" novalidate><header><h2 id="bkh">${t('b.t' + s)}</h2><button type="button" class="x" data-x><span class="sr">${t('close')}</span></button></header><div class="prog">${[1, 2, 3].map(i => `<button type="button" data-go="${i}" class="${i <= s ? 'on' : ''}" ${i < s ? '' : 'tabindex="-1"'} aria-label="${t('b.t' + i)}"></button>`).join('')}</div><div class="bb" data-lenis-prevent>${body}</div><p class="err" role="alert">${err}</p><footer>${s > 1 ? `<button type="button" class="tx" data-back>${t('b.back')}</button>` : '<span></span>'}<button class="btn ink" ${s === 2 && !b.car ? 'hidden' : ''}>${t(s === 3 ? 'b.send' : 'b.next')}</button></footer></form>`; $('.bb', D).scrollTop = keep;
  }
  const grab = () => $$('[data-k]', D).forEach(e => { if (e.dataset.k in b) b[e.dataset.k] = e.value; });
  const go = n => { s = n; err = ''; draw(); $('.bb', D).scrollTop = 0; };
  D.addEventListener('input', () => { if (err) { err = ''; $('.err', D).textContent = ''; } });
  D.addEventListener('change', e => { if (e.target.dataset.x) b[e.target.dataset.x] = e.target.checked; });
  D.addEventListener('click', e => {
    const q = z => e.target.closest(z); let x; if (q('[data-x]') && !q('input')) return D.close();
    if (x = q('[data-svc]')) { grab(); b.svc = x.dataset.svc; base(); err = ''; return draw(); } if (x = q('[data-two]')) { grab(); const v = x.dataset.v; if (x.dataset.two === 'dir' && v !== b.dir) { [b.from, b.to] = [b.to, b.from]; $$('[data-k=from],[data-k=to]', D).forEach(i => i.removeAttribute('data-k')); } b[x.dataset.two] = v === 'true' ? true : v === 'false' ? false : v; return draw(); }
    if (x = q('[data-c]')) { const k = x.dataset.c, v = +x.dataset.v, R = { guests: [1, 60], hours: [2, 14], days: [1, 60], cars: [1, 20] }[k]; b[k] = clamp(b[k] + v, ...R); if (b.svc === 'group' && k === 'guests') b.cars = Math.max(b.cars, Math.ceil(b.guests / 7)); draw(); $(`[data-c="${k}"][data-v="${v}"]`, D)?.focus(); return; }
    if (x = q('[data-pick]')) { b.car = x.dataset.pick; return go(3); } if (x = q('[data-go]')) { if (+x.dataset.go < s) { grab(); go(+x.dataset.go); } return; } if (q('[data-back]')) { grab(); return go(s - 1); }
  });
  D.addEventListener('submit', e => {
    e.preventDefault(); grab(); const f = flat();
    if (s === 1) { const need = ['air', 'jet', 'city', 'group'].includes(b.svc); err = !f.from.trim() ? t('b.e0') : need && !f.to.trim() ? t('b.e4') : !b.date || !b.time || DB.stamp(b.date, b.time) < Date.now() ? t('b.e3') : ''; if (err) { draw(); $(!f.from.trim() ? '[data-k=from]' : need && !f.to.trim() ? '[data-k=to]' : '[data-k=time]', D)?.focus(); return; } if (b.car && b.car !== 'any') { const c = DB.car(b.car); if (small(c) || busy(c)) b.car = ''; } return go(b.car ? 3 : 2); }
    if (s === 2) return go(3);
    err = b.name.trim().length < 2 ? t('b.e1') : b.phone.replace(/\D/g, '').length < 8 ? t('b.e2') : ''; if (err) { draw(); $(b.name.trim().length < 2 ? '[data-k=name]' : '[data-k=phone]', D).focus(); return; }
    const any = b.car === 'any', n = DB.add({ svc: b.svc, date: b.date, time: b.time, from: keyOf(f.from.trim()), to: keyOf(f.to.trim()), out: f.out || 0, car: any ? '' : b.car, unit: '', driver: '', hours: len().hours, days: len().days || undefined, cars: nCars(), status: 'new', price: 0, payments: [], acc: '', src: 'web', name: b.name.trim(), country: '', lang, phone: b.phone.trim(), note: b.note.trim(), flight: b.flight.trim().toUpperCase(), guests: b.guests, bags: b.guests, self: b.svc === 'rent' && b.self ? 1 : 0, guard: b.guard ? 1 : 0, flowers: b.flowers ? 1 : 0, sent: [], fresh: 1 });
    try { localStorage.setItem('gc.mine', n.id); } catch (x) { } mine(); pass();
  });
  function pass() {
    let id; try { id = localStorage.getItem('gc.mine'); } catch (e) { } const n = DB.find(id); if (!n) return; s = 9; b = b || {};
    const R = [['bar.what', t('s.' + n.svc)], ['b.car', n.car ? DB.car(n.car).n + (n.cars > 1 ? ` × ${n.cars}` : '') : t('b.any')], ['b.when', `${fmt(n.date)}, ${n.time}`], ['b.route', routeOf(n)], ['b.guests', n.guests]], msg = [t('wa.hi'), ...R.map(r => `${t(r[0])}: ${r[1]}`), n.flight && `${n.flight}`, n.flowers && t('b.flow'), n.guard && t('b.guard'), n.self && t('b.self'), n.note, n.name, n.id].filter(Boolean).join('\n');
    D.className = 'bk dn'; D.innerHTML = `<div class="ps"><button type="button" class="x" data-x><span class="sr">${t('close')}</span></button><video src="vid/badge.mp4" poster="f/e/15.webp" muted loop playsinline ${still ? '' : 'autoplay'}></video><div><p class="st1" data-s="${n.status}">${t('st.' + n.status)}</p><h2 id="bkh">${n.status === 'new' ? esc(t('b.done', { n: n.name.split(' ')[0] })) : t('s.' + n.svc)}</h2>${n.status === 'new' ? `<p>${t('b.donep')}</p>` : ''}<dl>${R.map(r => `<div><dt>${t(r[0])}</dt><dd dir="auto">${esc(r[1])}</dd></div>`).join('')}<div><dt>${t('b.code')}</dt><dd dir="ltr">${n.id}</dd></div></dl><a class="btn gold" target="_blank" rel="noopener" href="${esc(wa(msg))}"><svg><use href="#wa"/></svg>${t('b.wab')}</a></div></div>`; show(); $('video', D)?.play?.().catch(() => { });
  }
  return { start, pass, draw, get open() { return D.open; }, get s() { return s; } };
})();

/* ---------- start ---------- */
function draw() { text(); services(); fleet(); days(); revs(); $$('video[data-src]').forEach(v => vis.observe(v)); requestAnimationFrame(() => { reveals(); ScrollTrigger.refresh(); }); head(); }
$('#bar').addEventListener('submit', e => { e.preventDefault(); const v = $('#q-f').value.trim(), s = $('#q-s').value, k = Object.keys(PLACES).find(x => PLACES[x].includes(v)); BK.start({ svc: s, date: $('#q-d').value, ...(s === 'air' ? (k === 'spx' || k === 'cai' || !v ? { air: k || 'cai' } : { dir: 'out', from: v }) : { from: v }) }); });
let rw = innerWidth, rt; addEventListener('resize', () => { film.size(); if (innerWidth !== rw) { rw = innerWidth; clearTimeout(rt); rt = setTimeout(draw, 250); } });
DB.on(() => { mine(); services(); fleet(); if (BK.open && BK.s === 9) BK.pass(); });
/* once the page is open, fetch the next pictures quietly so scrolling never meets an empty frame */
addEventListener('load', () => setTimeout(() => { $$('#rail img').slice(0, phone.matches ? 3 : 6).concat($$('#cab img'), $$('#svi img')).forEach(i => { i.fetchPriority = 'low'; i.loading = 'eager'; }); setTimeout(() => $$('#dayi img').forEach(i => { i.fetchPriority = 'low'; i.loading = 'eager'; }), 2500); }, 1500));
(function () {
  motion(); $('#menu').inert = true; const d = $('#q-d'); d.min = DB.day(0); d.value = DB.day(1);
  film = new Film($('#film'), phone.matches ? 'f/m/' : 'f/d/', 57, p => phone.matches ? .5 : .34 + .3 * p); emb = new Film($('#emb'), 'f/e/', 31, .5); emb.want = 0; film.size(); if (still) { film.want = 9; }
  const first = film.load(still ? 9 : 0); Promise.race([Promise.all([document.fonts.ready, new Promise(r => { const k = () => film.im[0] ? r() : setTimeout(k, 30); k(); })]), new Promise(r => setTimeout(r, 1800))]).then(() => {
    draw(); film.size(); document.documentElement.classList.add('ready'); requestAnimationFrame(tick);
    if (!still) { gsap.from('.ha h1,.ha p', { y: 46, autoAlpha: 0, duration: 1.4, ease: 'expo.out', stagger: .12, delay: .35 }); gsap.from('#bar', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: .7, clearProps: 'all' }); const o = { v: 0 }; first.then?.(() => { }); setTimeout(() => gsap.to(o, { v: 1, duration: 2.4, ease: 'power1.inOut', onUpdate: () => intro = o.v }), 700); }
    rail('#rail', '#cp', '#cn'); rail('#revs', '#rp', '#rn');
  });
})();
