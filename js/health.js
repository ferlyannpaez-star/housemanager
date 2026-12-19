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
    return { people: [], measures: [], doctors: [], appointments: [], settings: { pinHash: '', pinSalt: '', pinIter: 0 } };
  }
  /** Every household family member gets a Health profile (linked by memberId); Health-only people are kept as they are. */
  function ensurePeople(state) {
    const h = state.health = state.health || blank();
    ['people', 'measures', 'doctors', 'appointments'].forEach(k => { h[k] = h[k] || []; });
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

  root.MHM = root.MHM || {};
  root.MHM.Health = { blank, ensurePeople, personInfo, age, ageText, toKg, toCm, kgToLb, cmToIn, latestMeasures,
    clinicOpen, nearestClinicDay, hoursText, parseHours, nextVisit, defaultDrive, makePin, checkPin, toMin, fromMin, addDays, addMonths, DAYS };
})(typeof window !== 'undefined' ? window : globalThis);
