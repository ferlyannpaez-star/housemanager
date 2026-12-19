/* Montalban Home Manager — Health records, step 1 (spec §14, 19 Dec 2026): the rules behind People, Doctors & clinics
   and Appointments. No screens here (they are in app.js), so the rules can be tested on their own (tests.html). */
(function (root) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const toMin = t => { const m = /^(\d\d):(\d\d)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const fromMin = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const dt = d => new Date(d + 'T00:00:00Z');
  const iso = x => x.toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = dt(d); x.setUTCDate(x.getUTCDate() + n); return iso(x); };
  const addMonths = (d, n) => { const x = dt(d), day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return iso(x); };
  const dow = d => dt(d).getUTCDay();
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /** The health part of the state, created when missing. */
  function blank() {
    return { people: [], measures: [], doctors: [], appointments: [], meds: [], doses: [], bottles: DEFAULT_BOTTLES(), settings: { pinHash: '', pinSalt: '', pinIter: 0 } };
  }
  /** Every household family member gets a Health profile (linked by memberId); Health-only people are kept as they are. */
  function ensurePeople(state) {
    const h = state.health = state.health || blank();
    ['people', 'measures', 'doctors', 'appointments', 'meds', 'doses'].forEach(k => { h[k] = h[k] || []; });
    if (!h.bottles) h.bottles = DEFAULT_BOTTLES(); // step 2: the Calpol bottle from question 26
    h.settings = h.settings || { pinHash: '', pinSalt: '', pinIter: 0 };
    let added = 0;
    (state.members || []).forEach(m => {
      if (h.people.some(p => p.memberId === m.id)) return;
      h.people.push({ id: 'hp_' + m.id, memberId: m.id, name: '', sex: '', bloodType: '', allergies: '', conditions: '', doctorIds: [], emergency: '', notes: '', active: true });
      added++;
    });
    return added;
  }
  /** A person's name and birthday: from the household member when linked, otherwise from the Health profile. */
  function personInfo(state, p) {
    const m = p && p.memberId ? (state.members || []).find(x => x.id === p.memberId) : null;
    return { name: (m ? m.name : p && p.name) || 'Unnamed', birthday: (m ? m.birthday : p && p.birthday) || '', household: !!m };
  }
  /** Age in years and months on a date (null without a full birthday). */
  function age(birthday, on) {
    if (!/^\d{4}-\d\d-\d\d$/.test(birthday || '') || !on || on < birthday) return null;
    let m = (+on.slice(0, 4) - +birthday.slice(0, 4)) * 12 + (+on.slice(5, 7) - +birthday.slice(5, 7));
    if (+on.slice(8) < +birthday.slice(8)) m--;
    return { years: Math.floor(m / 12), months: m % 12 };
  }
  const ageText = a => !a ? '' : a.years >= 3 ? a.years + ' yrs' : a.years === 2 ? '2 yrs' + (a.months ? ' ' + a.months + ' mos' : '') : (a.years * 12 + a.months) + ' months';

  // ---------- units (saved as kg and cm, spec §14.2 #30) ----------
  const toKg = (v, unit) => { const n = Number(v); if (!isFinite(n) || n <= 0) return null; return Math.round((unit === 'lb' ? n * 0.45359237 : n) * 100) / 100; };
  const toCm = (v, unit) => { const n = Number(v); if (!isFinite(n) || n <= 0) return null; return Math.round((unit === 'in' ? n * 2.54 : n) * 10) / 10; };
  const kgToLb = kg => Math.round(kg / 0.45359237 * 10) / 10;
  const cmToIn = cm => Math.round(cm / 2.54 * 10) / 10;
  /** Latest weight and height of a person (each from its own latest entry). */
  function latestMeasures(state, personId) {
    const list = ((state.health && state.health.measures) || []).filter(m => m.personId === personId).sort((a, b) => b.date.localeCompare(a.date));
    const w = list.find(m => m.weightKg), h = list.find(m => m.heightCm);
    return { weight: w ? { kg: w.weightKg, date: w.date } : null, height: h ? { cm: h.heightCm, date: h.date } : null };
  }

  // ---------- clinic hours ----------
  /** hours: [{ days:[1,3,5], from:'14:00', to:'17:00', note }]. Returns true / false, or null when no hours are recorded. */
  function clinicOpen(clinic, date, time) {
    const hrs = (clinic && clinic.hours) || []; if (!hrs.length) return null;
    const d = dow(date), t = toMin(time);
    return hrs.some(h => (h.days || []).includes(d) && (t == null || (toMin(h.from) == null || t >= toMin(h.from)) && (toMin(h.to) == null || t < toMin(h.to))));
  }
  /** The nearest day (on or after `date`, up to 60 days) when the clinic has hours. null if no hours are recorded. */
  function nearestClinicDay(clinic, date) {
    const hrs = (clinic && clinic.hours) || []; if (!hrs.length) return null;
    for (let i = 0; i <= 60; i++) { const d = addDays(date, i); if (hrs.some(h => (h.days || []).includes(dow(d)))) return d; }
    return null;
  }
  /** "Mon, Wed, Fri 14:00–17:00 (first-come)" lines for a clinic. */
  const hoursText = clinic => ((clinic && clinic.hours) || []).map(h => (h.days || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => DAYS[d]).join(', ') + (h.from ? ' ' + h.from + (h.to ? '–' + h.to : '') : '') + (h.note ? ' (' + h.note + ')' : '')).join('; ');
  /** Parse hours typed as lines: "Mon Wed Fri 14:00-17:00 first-come". */
  function parseHours(text) {
    const out = [];
    String(text || '').split(/\n|;/).map(s => s.trim()).filter(Boolean).forEach(line => {
      const days = []; DAYS.forEach((n, i) => { if (new RegExp('\\b' + n, 'i').test(line)) days.push(i); });
      if (/\bdaily\b|\beveryday\b|\bevery day\b/i.test(line)) days.push(0, 1, 2, 3, 4, 5, 6);
      if (/\bweekdays\b|mon\s*[-–]\s*fri/i.test(line)) days.push(1, 2, 3, 4, 5);
      if (/mon\s*[-–]\s*sat/i.test(line)) days.push(1, 2, 3, 4, 5, 6);
      const t = /(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*[-–to]+\s*(\d{1,2})(?::(\d\d))?\s*(am|pm)?/i.exec(line);
      const hm = (h, m, ap) => { h = +h; if (ap) { ap = ap.toLowerCase(); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; } return pad(h) + ':' + (m || '00'); };
      const from = t ? hm(t[1], t[2], t[3] || (t[6] && +t[1] < +t[4] ? t[6] : t[3])) : '', to = t ? hm(t[4], t[5], t[6]) : '';
      const note = line.replace(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b|daily|everyday|every day|weekdays/gi, '').replace(t ? t[0] : /$^/, '').replace(/\s*[,;]\s*/g, ' ').replace(/^[\s\-–]+|[\s\-–]+$/g, '').replace(/\s+/g, ' ').trim();
      const uniq = [...new Set(days)].sort();
      if (uniq.length) out.push({ days: uniq, from, to, note });
    });
    return out;
  }

  // ---------- next visit (spec §14.6) ----------
  /** kind: 'days' | 'months' | 'labs' | 'none'. Returns { date, adjusted, reason } (date null for labs/none). */
  function nextVisit(from, kind, n, clinic) {
    if (kind === 'labs') return { date: null, waiting: true };
    if (kind !== 'days' && kind !== 'months') return { date: null };
    n = Math.max(1, Math.round(Number(n) || 0));
    const want = kind === 'months' ? addMonths(from, n) : addDays(from, n);
    const open = clinicOpen(clinic, want, null);
    if (open === false) { const d = nearestClinicDay(clinic, want); return { date: d || want, wanted: want, adjusted: !!d && d !== want }; }
    return { date: want, wanted: want, adjusted: false };
  }
  /** Driver times for an appointment: leaves 60 min before, back 2 hours after the start (editable on the form). */
  function defaultDrive(time) {
    const t = toMin(time); if (t == null) return { from: '', to: '' };
    return { from: fromMin(Math.max(0, t - 60)), to: fromMin(Math.min(23 * 60 + 59, t + 120)) };
  }

  // ---------- Health PIN (salted PBKDF2 hash, spec §14.3) ----------
  const hex = buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  async function hashPin(pin, saltHex, iter) {
    const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, key, 256));
  }
  async function makePin(pin) {
    if (!/^\d{4,6}$/.test(String(pin))) throw new Error('The PIN must be 4 to 6 digits.');
    const salt = hex(crypto.getRandomValues(new Uint8Array(16))), iter = 150000;
    return { pinSalt: salt, pinIter: iter, pinHash: await hashPin(pin, salt, iter) };
  }
  async function checkPin(settings, pin) {
    if (!settings || !settings.pinHash) return false;
    return (await hashPin(pin, settings.pinSalt, settings.pinIter)) === settings.pinHash;
  }

  // ---------- Medicines (spec §14.6, step 2 built 19 Dec 2026) ----------
  /**
   * Children's fever and pain medicines: used ONLY to flag a dose outside the usual range, never to choose one (spec §14.7).
   * Figures checked 19 Dec 2026 against: healthdirect Australia (paracetamol for children), Australian Prescriber "Paediatric analgesia",
   * bpac NZ (paracetamol), Interior Health BC ibuprofen dosage chart, American Academy of Pediatrics (HealthyChildren.org, ibuprofen).
   */
  const REFS = {
    paracetamol: { name: 'Paracetamol', perKg: 15, minGapH: 4, maxDosesDay: 4, maxPerKgDay: 60, maxDoseMg: 1000, maxDayMg: 4000, minAgeMonths: 1,
      text: '15 mg/kg a dose, every 4–6 hours, at most 4 doses in 24 hours (60 mg/kg a day); never over 1 g a dose or 4 g a day. Children 1 month and up. Not for more than 48 hours without the doctor.',
      sources: [['healthdirect Australia', 'https://www.healthdirect.gov.au/medicines/paracetamol'], ['Australian Prescriber', 'https://www.nps.org.au/australian-prescriber/articles/paediatric-analgesia-1'], ['bpac NZ', 'https://bpac.org.nz/2018/paracetamol.aspx']] },
    ibuprofen: { name: 'Ibuprofen', perKg: 10, minGapH: 6, maxPerKgDay: 40, minAgeMonths: 6,
      text: '5–10 mg/kg a dose, every 6–8 hours, at most 40 mg/kg a day. Under 6 months only if the doctor says so.',
      sources: [['Interior Health BC chart', 'https://www.interiorhealth.ca/sites/default/files/PDFS/ibuprofen-tablet-dosage-chart.pdf'], ['AAP (HealthyChildren.org)', 'https://www.healthychildren.org/English/safety-prevention/at-home/medication-safety/Pages/Ibuprofen-for-Fever-and-Pain.aspx']] },
  };
  const FORMS = { syrup: 'Syrup / suspension', drops: 'Drops', tablet: 'Tablet', capsule: 'Capsule', inhaler: 'Inhaler / nebule', cream: 'Cream / ointment', other: 'Other' };
  const LIQUID = f => f === 'syrup' || f === 'drops';
  const COUNTED = f => f === 'tablet' || f === 'capsule';
  const ing = s => String(s || '').trim().toLowerCase();
  const round = (x, d) => { const p = Math.pow(10, d || 0); return Math.round(x * p) / p; };

  /** Bottles at home: the first one is the owner's answer to question 26. */
  const DEFAULT_BOTTLES = () => [{ id: 'hb_calpol250', name: 'Calpol 250 mg/5 mL', ingredient: 'paracetamol', mg: 250, ml: 5, step: 0.5, form: 'syrup' }];
  const mgPerMl = b => b && b.ml > 0 ? b.mg / b.ml : 0;
  const bottleText = b => b ? `${b.mg} mg/${b.ml} mL` : '';

  // date-time strings 'YYYY-MM-DDTHH:MM' (Manila time); minutes only for arithmetic
  const dtMin = s => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) / 60000 : null; };
  const minDt = n => new Date(n * 60000).toISOString().slice(0, 16);
  const nowStr = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), g = t => (p.find(x => x.type === t) || {}).value;
    return `${g('year')}-${g('month')}-${g('day')}T${g('hour')}:${g('minute')}`; };

  const medActiveOn = (m, d) => m.active !== false && (!m.start || m.start <= d) && (!m.end || d <= m.end);
  /** Scheduled times of a medicine on a date ('HH:MM'); as-needed medicines have none. */
  function dueTimes(m, d) {
    const s = m.schedule || {};
    if (!medActiveOn(m, d) || s.type === 'prn') return [];
    if (s.type === 'every') {
      const n = Math.round(Number(s.everyH) * 60); if (!(n >= 60)) return [];
      const anchor = dtMin((m.start || d) + 'T' + (s.firstAt || '08:00')), d0 = dtMin(d + 'T00:00'), out = [];
      for (let t = anchor + Math.max(0, Math.ceil((d0 - anchor) / n)) * n; t < d0 + 1440; t += n) out.push(minDt(t).slice(11));
      return out;
    }
    return [...new Set((s.times || []).filter(t => toMin(t) != null))].sort();
  }
  /** Every scheduled dose of a date, with the record when it was given or skipped. */
  function doseRows(h, d) {
    const rows = [];
    (h.meds || []).forEach(m => dueTimes(m, d).forEach(t => {
      const due = d + 'T' + t;
      rows.push({ med: m, due, time: t, rec: (h.doses || []).find(x => x.medId === m.id && x.due === due) || null });
    }));
    return rows.sort((a, b) => a.due.localeCompare(b.due) || String(a.med.personId).localeCompare(String(b.med.personId)));
  }
  /** mg in one dose: liquid from the bottle, tablets from their strength; null when not in mg (e.g. puffs). */
  function doseMg(m, bottle) {
    if (LIQUID(m.form)) return m.doseMl > 0 && mgPerMl(bottle) ? round(m.doseMl * mgPerMl(bottle), 1) : (m.doseMg > 0 ? +m.doseMg : null);
    if (COUNTED(m.form)) return m.strengthMg > 0 && m.units > 0 ? round(m.strengthMg * m.units, 1) : null;
    return m.doseMg > 0 ? +m.doseMg : null;
  }
  /** What one dose takes from the stock: mL for liquids, tablets or capsules, otherwise 1. */
  const perDose = m => LIQUID(m.form) ? (+m.doseMl || 0) : COUNTED(m.form) ? (+m.units || 0) : 1;
  const unitOf = m => LIQUID(m.form) ? 'mL' : m.form === 'capsule' ? 'capsules' : m.form === 'tablet' ? 'tablets' : 'doses';
  function doseText(m, bottle) {
    const mg = doseMg(m, bottle), u = m.units == 1 ? (m.form === 'capsule' ? 'capsule' : 'tablet') : unitOf(m);
    if (LIQUID(m.form) && m.doseMl > 0) return `${round(m.doseMl, 2)} mL` + (mg ? ` (${mg} mg)` : '');
    if (COUNTED(m.form) && m.units > 0) return `${m.units} ${u}` + (mg ? ` (${mg} mg)` : '');
    return m.doseText || (mg ? mg + ' mg' : '');
  }
  function scheduleText(m, fmt) {
    const s = m.schedule || {}, meal = { before: ', before meals', after: ', after meals', with: ', with meals' }[s.meals] || '';
    const span = m.end ? ` until ${fmt ? fmt(m.end) : m.end}` : ' (ongoing)';
    if (s.type === 'prn') return `As needed: at least ${s.gapH || '?'} hours apart` + (s.maxPerDay ? `, at most ${s.maxPerDay} in 24 hours` : '') + meal + span;
    if (s.type === 'every') return `Every ${s.everyH} hours from ${s.firstAt || '08:00'}` + meal + span;
    return `At ${(s.times || []).join(', ') || '—'}` + meal + span;
  }
  /** Given doses (not skipped) of one person's medicines with this ingredient in the 24 hours before `at`. */
  function givenSince(h, personId, ingredient, at, hours) {
    const t1 = dtMin(at), t0 = t1 - (hours || 24) * 60, ids = new Set((h.meds || []).filter(m => m.personId === personId && (m.ingredients || []).map(ing).includes(ing(ingredient))).map(m => m.id));
    return (h.doses || []).filter(x => ids.has(x.medId) && !x.skipped && x.at && dtMin(x.at) > t0 && dtMin(x.at) <= t1);
  }
  /** As-needed medicine: when the next dose is allowed and whether the 24-hour limit is reached (spec §14.6). */
  function prnStatus(h, m, at) {
    const s = m.schedule || {}, now = dtMin(at);
    const mine = (h.doses || []).filter(x => x.medId === m.id && !x.skipped && x.at && dtMin(x.at) <= now).sort((a, b) => a.at.localeCompare(b.at));
    // the gap counts from the last dose of any medicine with the same ingredient (e.g. a fever syrup and a cold syrup)
    const same = (m.ingredients || []).flatMap(i => givenSince(h, m.personId, i, at, 72)).concat(mine).sort((a, b) => a.at.localeCompare(b.at));
    const last = same[same.length - 1] || null;
    const nextAt = last && s.gapH > 0 ? minDt(dtMin(last.at) + Math.round(s.gapH * 60)) : null;
    const count = mine.filter(x => dtMin(x.at) > now - 1440).length;
    const maxReached = s.maxPerDay > 0 && count >= s.maxPerDay;
    const first24 = mine.filter(x => dtMin(x.at) > now - 1440)[0];
    return { last, nextAt, count, tooSoon: !!nextAt && nextAt > at, maxReached, freeAt: maxReached && first24 ? minDt(dtMin(first24.at) + 1440) : null };
  }
  /** Dose calculator: mL for the bottle, rounded to its measure (spec §14.6). Never chooses the dose. */
  function calc(o) {
    const b = o.bottle, k = mgPerMl(b), step = b && b.step > 0 ? +b.step : 0.5;
    const mg = o.mg > 0 ? +o.mg : (o.mgPerKg > 0 && o.kg > 0 ? o.mgPerKg * o.kg : 0);
    if (!(mg > 0) || !(k > 0)) return null;
    const rawMl = mg / k, ml = Math.max(step, round(Math.round(rawMl / step) * step, 2));
    return { mg: round(mg, 1), rawMl: round(rawMl, 2), ml, step, mgGiven: round(ml * k, 1), perKg: o.kg > 0 ? round(ml * k / o.kg, 1) : null, slackMg: step * k / 2 };
  }
  /** Flags against the reference table: only warnings, never a suggested dose. */
  function checkDose(o) {
    const r = REFS[ing(o.ingredient)]; if (!r || !(o.mg > 0)) return [];
    const out = [], slack = o.slackMg || 0, kg = o.kg > 0 ? +o.kg : 0, before = o.mgLast24 || 0;
    if (o.ageMonths != null && r.minAgeMonths && o.ageMonths < r.minAgeMonths) out.push(`${r.name} is usually not given under ${r.minAgeMonths === 1 ? '1 month' : r.minAgeMonths + ' months'} unless the doctor says so`);
    if (kg && o.mg > r.perKg * kg + slack) out.push(`More than the usual ${r.perKg} mg/kg a dose (${round(r.perKg * kg)} mg for ${kg} kg)`);
    if (r.maxDoseMg && o.mg > r.maxDoseMg) out.push(`More than ${r.maxDoseMg} mg in one dose`);
    if (kg && before + o.mg > r.maxPerKgDay * kg + slack) out.push(`Would make ${round(before + o.mg)} mg in 24 hours: more than ${r.maxPerKgDay} mg/kg a day (${round(r.maxPerKgDay * kg)} mg)`);
    if (r.maxDayMg && before + o.mg > r.maxDayMg) out.push(`Would make more than ${r.maxDayMg} mg in 24 hours`);
    if (r.maxDosesDay && (o.countLast24 || 0) >= r.maxDosesDay) out.push(`Already ${o.countLast24} doses of ${r.name.toLowerCase()} in 24 hours (usual limit ${r.maxDosesDay})`);
    if (!kg) out.push('No recent weight: the mg/kg check could not be made');
    return out;
  }
  /** Active medicines of one person that share an active ingredient (not a full interaction check). */
  function sameIngredient(meds, personId, d) {
    const by = {};
    meds.filter(m => m.personId === personId && medActiveOn(m, d)).forEach(m => (m.ingredients || []).map(ing).filter(Boolean).forEach(i => { (by[i] = by[i] || []).push(m); }));
    return Object.entries(by).filter(([, ms]) => ms.length > 1).map(([i, ms]) => ({ ingredient: i, meds: ms }));
  }
  /** Stock left and days until it runs out (scheduled medicines only). */
  function stockInfo(m, d) {
    if (!(m.stockQty >= 0) || m.stockQty === '' || m.stockQty == null) return null;
    const pd = perDose(m), perDay = dueTimes(m, d).length * pd;
    const days = perDay > 0 ? Math.floor(m.stockQty / perDay) : null;
    return { qty: round(+m.stockQty, 2), unit: unitOf(m), days, refill: days != null && days <= 7 };
  }

  root.MHM = root.MHM || {};
  root.MHM.Health = { blank, ensurePeople, personInfo, age, ageText, toKg, toCm, kgToLb, cmToIn, latestMeasures,
    clinicOpen, nearestClinicDay, hoursText, parseHours, nextVisit, defaultDrive, makePin, checkPin, toMin, fromMin, addDays, addMonths, DAYS,
    REFS, FORMS, LIQUID, COUNTED, DEFAULT_BOTTLES, mgPerMl, bottleText, dtMin, minDt, nowStr, medActiveOn, dueTimes, doseRows, doseMg, perDose, unitOf, doseText, scheduleText,
    givenSince, prnStatus, calc, checkDose, sameIngredient, stockInfo, round };
})(typeof window !== 'undefined' ? window : globalThis);
