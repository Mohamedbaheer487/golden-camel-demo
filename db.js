/* Golden Camel shared data. The website and the dashboard read and write the same store (demo: kept in this browser only). */
(function () {
  const KEY = 'gc.v2', pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); };
  const SERV = ['air', 'jet', 'hour', 'city', 'event', 'tour', 'group', 'guard', 'rent'];
  /* the cars: names from their own posts. Guests and bags are the usual figures for each model. */
  const CARS = [
    ['sclass', 'Mercedes S-Class', 'sedan', 3, 3], ['i7', 'BMW i7', 'sedan', 3, 3], ['eclass', 'Mercedes E-Class', 'sedan', 3, 3], ['gclass', 'Mercedes G-Class', 'suv', 4, 4], ['escalade', 'Cadillac Escalade', 'suv', 6, 6], ['rox', 'ROX 01', 'suv', 5, 5], ['range', 'Range Rover', 'suv', 4, 4], ['gls', 'Mercedes GLS 580', 'suv', 6, 5], ['vclass', 'Mercedes V-Class', 'van', 7, 7], ['jetour', 'Jetour T2', 'suv', 4, 4], ['cullinan', 'Rolls-Royce Cullinan', 'rare', 4, 4], ['urus', 'Lamborghini Urus', 'rare', 3, 3], ['cyber', 'Tesla Cybertruck', 'rare', 4, 4]
  ].map(c => ({ id: c[0], n: c[1], k: c[2], g: c[3], b: c[4] }));

  const seed = () => {
    /* Everything below is sample data for the demo: guests, prices, plates, chauffeurs. */
    const rate = { sclass: [3200, 950, 7800, 26], i7: [3000, 900, 7400, 24], eclass: [1500, 450, 3900, 14], gclass: [4200, 1300, 10500, 34], escalade: [3600, 1100, 9000, 30], rox: [2400, 700, 5900, 20], range: [3000, 900, 7600, 25], gls: [2900, 850, 7000, 24], vclass: [2100, 600, 5200, 18], jetour: [1300, 400, 3400, 12], cullinan: [12000, 4000, 30000, 90], urus: [11000, 3600, 27000, 85], cyber: [6000, 1900, 15000, 45] };
    const qty = { sclass: 3, i7: 1, eclass: 8, gclass: 4, escalade: 2, rox: 2, range: 2, gls: 1, vclass: 6, jetour: 2, cullinan: 1, urus: 1, cyber: 1 };
    const cars = {}, units = [];
    CARS.forEach((c, ci) => { const r = rate[c.id]; cars[c.id] = { on: true, air: r[0], hour: r[1], day: r[2], km: r[3], qty: qty[c.id] }; for (let i = 1; i <= qty[c.id]; i++) units.push({ id: c.id + '-' + i, car: c.id, n: i, s: ci === 7 ? 'service' : ci === 3 && i === 4 ? 'wash' : 'ready', km: 12000 + ((ci * 7919 + i * 3571) % 61000), next: 15000 + Math.ceil((12000 + ((ci * 7919 + i * 3571) % 61000)) / 10000) * 10000 - 5000, lic: day(((ci * 37 + i * 53) % 320) + (ci === 1 ? 9 : 24)), ins: day(((ci * 61 + i * 29) % 330) + 18), clean: {} }); });
    const drivers = [['d1', 'Chauffeur 1', ['ar', 'en', 'de']], ['d2', 'Chauffeur 2', ['ar', 'en', 'fr']], ['d3', 'Chauffeur 3', ['ar', 'en']], ['d4', 'Chauffeur 4', ['ar', 'en', 'it']], ['d5', 'Chauffeur 5', ['ar', 'en', 'tr']], ['d6', 'Chauffeur 6', ['ar', 'en', 'es']], ['d7', 'Chauffeur 7', ['ar']], ['d8', 'Chauffeur 8', ['ar', 'en', 'fr']]].map((d, i) => ({ id: d[0], n: d[1], l: d[2], ph: '+20 100 000 00' + (10 + i), lic: day(20 + (i * 71) % 400), off: i === 6 ? [day(0)] : [], star: [4.9, 5, 4.8, 4.9, 5, 4.7, 4.8, 5][i] }));
    const accounts = [{ id: 'a1', n: 'Hotel A, Nile', t: 'hotel', c: 10 }, { id: 'a2', n: 'Hotel B, New Cairo', t: 'hotel', c: 10 }, { id: 'a3', n: 'Company C', t: 'company', c: 0 }, { id: 'a4', n: 'Wedding planner D', t: 'planner', c: 8 }];
    const G = [['Daniel Weber', 'DE', 'de', 1, 'Still water, quiet ride'], ['Claire Moreau', 'FR', 'fr', 0, ''], ['Fahad Al Rashid', 'KW', 'ar', 1, 'Two cars, front car leads'], ['Emily Carter', 'US', 'en', 0, 'Travels with two children'], ['Nour El Din Samir', 'EG', 'ar', 0, 'White flowers on the bonnet'], ['Heba Mostafa', 'EG', 'ar', 0, ''], ['Lukas Brandt', 'DE', 'de', 0, ''], ['Sofia Rossi', 'IT', 'en', 0, ''], ['Khaled Aziz', 'EG', 'ar', 1, 'Same chauffeur every time'], ['Yasmine Benali', 'MA', 'fr', 1, 'Speaks French'], ['James Porter', 'GB', 'en', 0, ''], ['Sara Wahba', 'EG', 'ar', 0, ''], ['Omar Hegazy', 'EG', 'ar', 0, ''], ['Lina Barakat', 'LB', 'ar', 0, 'Late flights'], ['Thomas Keller', 'AT', 'de', 0, ''], ['Hugo Lambert', 'FR', 'fr', 0, '']];
    const guests = {}; G.forEach((g, i) => guests['+000 00 000 ' + (100 + i)] = { vip: !!g[3], pref: g[4] });
    /* day, time, service, guest, from, to, car, unit, driver, hours, status, price, paid share, account, source, extra */
    const R = [
      [0, '06:30', 'air', 0, 'cai', 'zam', 'sclass', 1, 'd1', 2, 'done', 3200, 1, 'a1', 'hotel', { flight: 'LH582', guests: 1 }],
      [0, '09:00', 'tour', 3, 'gar', '', 'gls', 0, '', 8, 'ok', 7000, .3, '', 'web', { guests: 5, stops: 1 }],
      [0, '10:00', 'hour', 8, 'new', 'new', 'gclass', 1, 'd3', 5, 'board', 6500, 1, '', 'repeat', { guests: 1 }],
      [0, '13:30', 'air', 1, 'cai', 'gar', 'eclass', 1, 'd2', 2, 'way', 1500, 0, 'a1', 'hotel', { flight: 'AF508', guests: 2 }],
      [0, '16:00', 'event', 4, 'new', 'hel', 'sclass', 2, 'd4', 5, 'ok', 9800, .5, 'a4', 'instagram', { guests: 2, flowers: 1 }],
      [0, '17:30', 'group', 2, 'cai', 'gar', 'escalade', 1, 'd5', 4, 'ok', 14400, .5, '', 'whatsapp', { guests: 6, cars: 2, guard: 1, flight: 'KU541' }],
      [0, '17:30', 'group', 2, 'cai', 'gar', 'escalade', 2, 'd6', 4, 'ok', 0, 0, '', 'whatsapp', { guests: 5, cars: 2, lead: 1, flight: 'KU541' }],
      [0, '21:15', 'air', 6, 'cai', 'new', 'eclass', 2, '', 2, 'ok', 1500, 0, '', 'web', { flight: 'LH584', guests: 2 }],
      [0, '22:40', 'air', 13, 'cai', 'zay', 'rox', 0, '', 2, 'new', 0, 0, '', 'web', { flight: 'ME306', guests: 4 }],
      [1, '05:45', 'air', 10, 'zam', 'cai', 'eclass', 3, 'd1', 2, 'ok', 1500, 1, 'a1', 'hotel', { out: 1, flight: 'BA154', guests: 1 }],
      [1, '08:00', 'tour', 7, 'dow', '', 'vclass', 1, 'd4', 8, 'ok', 5200, .3, 'a1', 'hotel', { guests: 6, stops: 1 }],
      [1, '09:30', 'city', 5, 'new', 'sok', 'rox', 1, 'd3', 5, 'new', 0, 0, '', 'web', { guests: 4 }],
      [1, '11:00', 'hour', 9, 'gar', 'gar', 'sclass', 1, 'd2', 6, 'ok', 5700, .5, 'a3', 'company', { guests: 2 }],
      [1, '19:00', 'event', 12, 'maa', 'zam', 'cullinan', 1, '', 4, 'new', 0, 0, 'a4', 'instagram', { guests: 2, flowers: 1 }],
      [2, '07:00', 'city', 11, 'hel', 'gou', 'gclass', 2, 'd5', 9, 'ok', 14800, .5, '', 'whatsapp', { guests: 3 }],
      [2, '14:00', 'jet', 2, 'cai', 'new', 'escalade', 1, 'd6', 3, 'ok', 5400, 1, '', 'whatsapp', { guests: 5 }],
      [2, '15:20', 'air', 14, 'cai', 'gar', 'i7', 1, '', 2, 'new', 0, 0, 'a2', 'hotel', { flight: 'OS863', guests: 2 }],
      [3, '10:00', 'rent', 15, 'zay', '', 'range', 1, '', 24, 'new', 0, 0, '', 'web', { guests: 2, days: 3, self: 1 }],
      [3, '18:00', 'event', 4, 'new', 'giz', 'sclass', 1, 'd1', 6, 'ok', 11200, .3, 'a4', 'instagram', { guests: 2, flowers: 1 }],
      [4, '09:00', 'group', 9, 'cai', 'dow', 'vclass', 2, 'd7', 8, 'ok', 26000, .5, 'a3', 'company', { guests: 24, cars: 4 }],
      [6, '20:00', 'hour', 8, 'new', 'new', 'gclass', 1, 'd3', 5, 'ok', 6500, 0, '', 'repeat', { guests: 2 }],
      [-1, '08:00', 'tour', 10, 'gar', '', 'eclass', 2, 'd2', 8, 'done', 3900, 1, 'a1', 'hotel', { guests: 2, stops: 1, star: 5 }],
      [-1, '19:30', 'event', 12, 'maa', 'zam', 'gclass', 1, 'd4', 4, 'done', 8200, 1, 'a4', 'instagram', { guests: 2, star: 5 }],
      [-2, '12:00', 'air', 13, 'cai', 'new', 'sclass', 1, 'd1', 2, 'done', 3200, 1, '', 'google', { guests: 2 }],
      [-3, '09:00', 'city', 5, 'new', 'nor', 'rox', 1, 'd5', 8, 'done', 9400, 1, '', 'web', { guests: 4, star: 5 }],
      [-4, '10:00', 'hour', 9, 'gar', 'gar', 'sclass', 1, 'd2', 8, 'done', 7600, 1, 'a3', 'company', { guests: 2 }],
      [-5, '16:00', 'air', 7, 'cai', 'dow', 'vclass', 1, 'd8', 2, 'done', 2100, 1, '', 'web', { guests: 6 }],
      [-6, '18:00', 'event', 4, 'new', 'new', 'cullinan', 1, 'd4', 5, 'done', 24000, 1, 'a4', 'instagram', { guests: 2, star: 5 }],
      [-7, '11:00', 'group', 2, 'cai', 'gar', 'gclass', 3, 'd6', 10, 'done', 38000, 1, '', 'whatsapp', { guests: 9, cars: 3, guard: 1 }],
      [-8, '13:00', 'air', 0, 'gar', 'cai', 'sclass', 1, 'd1', 2, 'done', 3200, 1, 'a1', 'hotel', { out: 1, guests: 1 }],
      [-9, '09:00', 'tour', 1, 'zam', '', 'eclass', 1, 'd8', 8, 'no', 3900, 0, '', 'web', { guests: 2 }],
      [-11, '08:30', 'city', 11, 'hel', 'sok', 'gclass', 2, 'd3', 6, 'done', 7300, 1, '', 'repeat', { guests: 3 }],
      [-14, '20:00', 'hour', 8, 'new', 'new', 'gclass', 1, 'd3', 5, 'done', 6500, 1, '', 'repeat', { guests: 1 }],
      [-18, '07:00', 'jet', 2, 'cai', 'gar', 'escalade', 1, 'd5', 3, 'done', 5400, 1, '', 'whatsapp', { guests: 5 }],
      [-24, '10:00', 'group', 9, 'cai', 'dow', 'eclass', 1, 'd2', 9, 'done', 31500, 1, 'a3', 'company', { guests: 22, cars: 7 }],
      [-33, '15:00', 'event', 12, 'maa', 'giz', 'sclass', 2, 'd4', 5, 'done', 9800, 1, 'a4', 'instagram', { guests: 2 }],
      [-39, '09:00', 'tour', 14, 'dow', '', 'vclass', 1, 'd1', 8, 'done', 5200, 1, 'a2', 'hotel', { guests: 5 }],
      [-47, '11:00', 'city', 5, 'new', 'gou', 'rox', 2, 'd5', 9, 'done', 10800, 1, '', 'web', { guests: 4 }],
      [-61, '18:00', 'event', 4, 'new', 'hel', 'gclass', 1, 'd4', 5, 'done', 8600, 1, 'a4', 'instagram', { guests: 2 }],
      [-70, '10:00', 'hour', 9, 'gar', 'gar', 'sclass', 1, 'd2', 8, 'done', 7600, 1, 'a3', 'company', { guests: 2 }],
      [-92, '08:00', 'group', 2, 'cai', 'gar', 'gclass', 1, 'd6', 10, 'done', 29000, 1, '', 'whatsapp', { guests: 8, cars: 3 }]
    ];
    const bookings = R.map((r, i) => { const [d, time, svc, g, from, to, car, unit, driver, hours, status, price, share, acc, src, x] = r, p = G[g], paid = Math.round(price * share); return { id: 'GC-' + (2401 + i), svc, date: day(d), time, from, to, car, unit: unit ? car + '-' + unit : '', driver, hours, status, price, payments: paid ? [{ d: day(Math.min(d, 0)), amt: paid, m: ['cash', 'card', 'transfer'][i % 3] }] : [], acc, src, name: p[0], country: p[1], lang: p[2], phone: '+000 00 000 ' + (100 + g), note: '', sent: status === 'done' ? ['ok', 'door', 'thanks'] : status === 'ok' && i % 2 ? ['ok'] : [], created: day(Math.min(d, 0) - 1 - (i % 4)), guests: 1, bags: 2, ...x }; });
    return { v: 2, cars, units, drivers, accounts, guests, bookings, seq: 2401 + R.length, base: day(0), serv: Object.fromEntries(SERV.map(s => [s, true])), offer: { on: false, n: 15 }, showPrice: false,
      costs: [{ id: 1, d: day(0), k: 'fuel', car: 'gclass', amt: 1450, n: '' }, { id: 2, d: day(-1), k: 'wash', car: 'sclass', amt: 380, n: 'Hand wash, interior' }, { id: 3, d: day(-2), k: 'service', car: 'gls', amt: 8600, n: 'Brakes' }, { id: 4, d: day(-5), k: 'fuel', car: 'vclass', amt: 1900, n: '' }, { id: 5, d: day(-8), k: 'pay', car: '', amt: 12000, n: 'Chauffeurs, week' }, { id: 6, d: day(-12), k: 'service', car: 'escalade', amt: 5200, n: 'Tyres' }, { id: 7, d: day(-36), k: 'pay', car: '', amt: 24000, n: 'Chauffeurs' }, { id: 8, d: day(-66), k: 'insurance', car: 'cullinan', amt: 18000, n: '' }], msg: {} };
  };
  let S; const subs = [];
  const save = quiet => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (!quiet) subs.forEach(f => f()); };
  /* demo only: the sample week always starts today */
  const fresh = () => { const n = Math.round((new Date(day(0) + 'T12:00') - new Date(S.base + 'T12:00')) / 864e5); if (n < 1) return; const mv = d => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return iso(x); }; S.bookings.forEach(b => { b.date = mv(b.date); b.created = mv(b.created); b.payments.forEach(p => p.d = mv(p.d)); }); S.units.forEach(u => { u.lic = mv(u.lic); u.ins = mv(u.ins); }); S.drivers.forEach(d => { d.lic = mv(d.lic); d.off = d.off.map(mv); }); S.costs.forEach(c => c.d = mv(c.d)); S.base = day(0); save(1); };
  const load = () => { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!S || S.v !== 2) { S = seed(); save(1); } fresh(); };
  addEventListener('storage', e => { if (e.key === KEY) { load(); subs.forEach(f => f()); } }); load();
  const mins = t => +t.slice(0, 2) * 60 + +t.slice(3), stamp = (d, t) => new Date(d + 'T' + (t || '00:00')).getTime(), live = b => b.status !== 'no';
  const KM = { nor: 280, sok: 125, gou: 455, sah: 470, alx: 220, spx: 50 };
  window.DB = {
    SERV, CARS, iso, day, pad, mins, stamp, live, get s() { return S; }, save, on: f => subs.push(f),
    car: id => CARS.find(c => c.id === id), set: id => S.cars[id], unit: id => S.units.find(u => u.id === id), driver: id => S.drivers.find(d => d.id === id), acc: id => S.accounts.find(a => a.id === id), find: id => S.bookings.find(b => b.id === id),
    end: b => stamp(b.date, b.time) + (b.days ? b.days * 24 : b.hours || 2) * 36e5,
    hits: (a, b) => a.id !== b.id && live(a) && live(b) && stamp(a.date, a.time) < DB.end(b) && stamp(b.date, b.time) < DB.end(a),
    /* how many of this model are free for the whole journey */
    free(car, x) { const t = { id: '', status: 'ok', hours: 2, ...x }, on = S.units.filter(u => u.car === car && u.s !== 'service').length; return on - S.bookings.filter(b => b.car === car && DB.hits(b, t)).length; },
    price(b) { const r = S.cars[b.car]; if (!r) return 0; const n = b.cars || 1, p = { air: r.air, jet: r.air * 1.5, hour: Math.min(r.hour * (b.hours || 4), r.day), tour: r.day, event: r.hour * Math.max(5, b.hours || 5) * 1.3, group: r.day, guard: r.day, rent: r.day * (b.days || 1), city: r.km * 1.4 * (KM[b.to] || KM[b.from] || 120) + r.air * .5 }[b.svc] || r.air; return Math.round(p * n * (S.offer.on ? 1 - S.offer.n / 100 : 1) / 50) * 50; },
    paid: b => b.payments.reduce((a, p) => a + p.amt, 0),
    add(b) { b.id = 'GC-' + (S.seq++); b.created = day(0); S.bookings.push(b); save(); return b; },
    reset() { S = seed(); save(); }, restore(j) { const o = JSON.parse(j); if (o.v !== 2 || !Array.isArray(o.bookings)) throw 0; S = o; save(); }
  };
})();
