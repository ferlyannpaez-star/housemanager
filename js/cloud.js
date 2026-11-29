/* Montalban Home Manager — shared data through Supabase (29 Nov 2026; replaces the OneDrive try-out,
   kept in archive/cloud-onedrive.js).
   Sign-in: Supabase email + password (accounts are added by the owner in the Supabase dashboard).
   Data: the whole household (one JSON object, as on the device) in one row of public.household_state,
   with a version number. Each save says which version it started from; if someone else saved first the
   owner chooses which copy to keep. Security: row-level security + the functions in supabase-setup.sql.
   Plain fetch() to the Supabase REST endpoints, no library. Works from the Netlify site, from
   localhost and from the file. Only the public "anon / publishable" key is ever used here — never the
   service_role / secret key. Tokens stay in this browser's localStorage. */
(function (root) {
  'use strict';
  // Can be filled in once so every device is set up already; otherwise entered in Settings on each device.
  const DEFAULT_URL = '';
  const DEFAULT_KEY = '';
  const LS = { url: 'mhm.sb.url', key: 'mhm.sb.key', tok: 'mhm.sb.tokens', user: 'mhm.sb.user', sync: 'mhm.sb.sync', house: 'mhm.sb.household', recovery: 'mhm.sb.recovery' };
  const PAUSED = 'Can\'t reach Supabase. A free project pauses after about a week without use: open supabase.com/dashboard, pick the project and click Restore, then try again in a few minutes.';

  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
  const listeners = [];
  let status = { state: 'off', text: 'Not connected' }, host = null, timer = null, busy = false, again = false, pollTimer = null, wired = false, members = null;
  const notify = () => listeners.forEach(f => { try { f(status); } catch (e) { /* ignore */ } });
  const setStatus = (state, text) => { status = { state, text, at: new Date().toISOString() }; notify(); };

  const config = () => ({ url: String(get(LS.url) || DEFAULT_URL || '').trim().replace(/\/+$/, ''), key: String(get(LS.key) || DEFAULT_KEY || '').trim() });
  const configured = () => { const c = config(); return !!(c.url && c.key); };
  function setConfig(url, key) {
    url = String(url || '').trim().replace(/\/+$/, ''); key = String(key || '').trim();
    if (url && !/^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(url)) throw new Error('The Project URL looks like https://abcdefghijkl.supabase.co');
    if (key && /service_role|^sb_secret_/i.test(key + decodeRole(key))) throw new Error('That is the secret (service_role) key. Never put it in the app — use the anon / publishable key.');
    const changedProject = url !== config().url;
    put(LS.url, url || null); put(LS.key, key || null);
    if (changedProject) [LS.tok, LS.user, LS.sync, LS.house].forEach(k => put(k, null));
  }
  function decodeRole(key) { try { return JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role || ''; } catch (e) { return ''; } }
  const supported = () => true;
  const signedIn = () => !!(get(LS.tok) || {}).refresh;

  // ---------- HTTP ----------
  async function call(path, opts) {
    opts = opts || {};
    const c = config(); if (!c.url || !c.key) throw new Error('Enter the Supabase Project URL and anon key first (Settings > Shared data).');
    const headers = Object.assign({ apikey: c.key, 'Content-Type': 'application/json' }, opts.headers || {});
    if (opts.auth !== false) headers.Authorization = 'Bearer ' + await accessToken();
    let res;
    try { res = await fetch(c.url + path, { method: opts.method || 'GET', headers, body: opts.body == null ? undefined : JSON.stringify(opts.body) }); }
    catch (e) { const err = new Error(navigator.onLine === false ? 'offline' : PAUSED); err.network = true; throw err; }
    if (res.status === 401 && opts.auth !== false && !opts.retried) { put(LS.tok, Object.assign(get(LS.tok) || {}, { exp: 0 })); return call(path, Object.assign({}, opts, { retried: true })); }
    const text = await res.text(); let j = null; try { j = text ? JSON.parse(text) : null; } catch (e) { j = text; }
    if (!res.ok) {
      if ([502, 503, 504, 540].includes(res.status)) throw new Error(PAUSED);
      const msg = (j && (j.error_description || j.msg || j.message || j.error)) || ('Supabase error ' + res.status);
      const err = new Error(/Could not find the function|relation .* does not exist|schema cache/i.test(msg) ? 'The database is not set up yet: run supabase-setup.sql in Supabase > SQL Editor.' : msg);
      err.status = res.status; throw err;
    }
    return j;
  }
  const rpc = (fn, args) => call('/rest/v1/rpc/' + fn, { method: 'POST', body: args || {} });

  // ---------- sign-in ----------
  function keepTokens(j) {
    put(LS.tok, { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (Number(j.expires_in) || 3600) * 1000 - 60000 });
    if (j.user) put(LS.user, { id: j.user.id, email: j.user.email || '', name: (j.user.user_metadata && (j.user.user_metadata.name || j.user.user_metadata.full_name)) || j.user.email || '' });
  }
  async function accessToken() {
    const t = get(LS.tok); if (!t || !t.refresh) throw new Error('Not signed in.');
    if (t.access && t.exp > Date.now()) return t.access;
    try { keepTokens(await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', auth: false, body: { refresh_token: t.refresh } })); return get(LS.tok).access; }
    catch (e) { if (e.network) throw e; put(LS.tok, null); throw new Error('Your sign-in has expired — please sign in again.'); }
  }
  async function signIn(email, password) {
    if (!configured()) throw new Error('Enter the Supabase Project URL and anon key first.');
    if (!email || !password) throw new Error('Enter your email and password.');
    let j;
    try { j = await call('/auth/v1/token?grant_type=password', { method: 'POST', auth: false, body: { email: String(email).trim(), password } }); }
    catch (e) { if (/invalid login|invalid_grant|credentials/i.test(e.message)) throw new Error('Wrong email or password.'); throw e; }
    keepTokens(j); put(LS.sync, null); put(LS.house, null);
    await afterSignIn();
  }
  /** Email a password-reset link (it opens this app; then you choose a new password in Settings). */
  async function resetPassword(email) {
    if (!email) throw new Error('Enter your email first.');
    const back = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    await call('/auth/v1/recover' + (back ? '?redirect_to=' + encodeURIComponent(back) : ''), { method: 'POST', auth: false, body: { email: String(email).trim() } });
  }
  async function setPassword(pw) {
    if (!pw || pw.length < 8) throw new Error('Use at least 8 characters.');
    await call('/auth/v1/user', { method: 'PUT', body: { password: pw } });
    put(LS.recovery, null);
  }
  const needsNewPassword = () => !!get(LS.recovery);
  /** Back from a password-reset (or invite) email link: #access_token=…&refresh_token=…&type=recovery */
  async function handleRedirect() {
    if (!/access_token=/.test(location.hash)) return false;
    const p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    keepTokens({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in') });
    try { const u = await call('/auth/v1/user'); keepTokens({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in'), user: u }); } catch (e) { /* keep going */ }
    if (/recovery|invite/.test(p.get('type') || '')) put(LS.recovery, true);
    return 'settings';
  }
  async function afterSignIn() {
    const h = await rpc('ensure_household', { hname: 'Montalban Household' });
    put(LS.house, h);
    wire();
    await sync();
    loadMembers();
  }
  function signOut() {
    const t = get(LS.tok);
    if (t && t.access && configured()) fetch(config().url + '/auth/v1/logout', { method: 'POST', headers: { apikey: config().key, Authorization: 'Bearer ' + t.access } }).catch(() => {});
    [LS.tok, LS.user, LS.sync, LS.house, LS.recovery].forEach(k => put(k, null)); members = null; clearInterval(pollTimer); pollTimer = null;
    setStatus('off', 'Signed out — this device keeps its own copy');
  }

  // ---------- members ----------
  async function loadMembers() { try { members = await rpc('list_members'); } catch (e) { members = null; } notify(); return members; }
  async function addMember(email, role) { const r = await rpc('add_member', { member_email: String(email || '').trim(), member_role: role || 'owner' }); await loadMembers(); return r; }
  async function removeMember(email) { const r = await rpc('remove_member', { member_email: email }); await loadMembers(); return r; }

  // ---------- read / write ----------
  const household = () => get(LS.house);
  async function remoteInfo() { const r = await rpc('state_info', { h: household() }); return (r && r[0]) || null; }
  async function readRemote() {
    const r = await call('/rest/v1/household_state?select=data,version,updated_at&household_id=eq.' + encodeURIComponent(household()));
    return (r && r[0]) || null;
  }
  async function writeRemote(data, expected) {
    const v = await rpc('save_state', { h: household(), new_data: data, expected_version: expected == null ? null : expected });
    if (v == null) { const e = new Error('conflict'); e.conflict = true; throw e; }
    return v;
  }
  const clean = s => { const c = Object.assign({}, s); delete c._persisted; c._savedAt = new Date().toISOString(); c._savedBy = (get(LS.user) || {}).email || ''; return c; };
  const kb = s => { const n = JSON.stringify(s).length; return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; };

  /** Bring this device and Supabase in line. Called on start, after sign-in, on focus and every minute. */
  async function sync(opts) {
    opts = opts || {};
    if (!host || !signedIn()) return;
    if (busy) { again = true; return; }
    busy = true; let retry = false;
    try {
      setStatus('busy', 'Checking Supabase…');
      if (!household()) put(LS.house, await rpc('ensure_household', { hname: 'Montalban Household' }));
      const st = host.getState(), last = get(LS.sync) || {}, localChanged = (st._rev || 0) !== last.rev;
      const info = await remoteInfo();
      if (!info) { // nothing saved yet: upload this device's data
        const body = clean(st), v = await writeRemote(body, null);
        put(LS.sync, { version: v, rev: st._rev || 0 }); setStatus('ok', 'Saved to Supabase (' + kb(body) + ')'); return;
      }
      const remoteChanged = info.version !== last.version;
      if (opts.force === 'push' || (!remoteChanged && localChanged)) {
        const body = clean(st), v = await writeRemote(body, info.version);
        put(LS.sync, { version: v, rev: st._rev || 0 }); setStatus('ok', 'Saved to Supabase (' + kb(body) + ')'); return;
      }
      if (opts.force === 'pull' || (remoteChanged && !localChanged)) {
        const r = await readRemote(); if (!r) throw new Error('The saved copy could not be read.');
        host.setState(r.data, 'Loaded the shared copy' + (info.updated_by_email ? ' (saved by ' + info.updated_by_email + ')' : ''));
        put(LS.sync, { version: r.version, rev: (host.getState()._rev || 0) }); setStatus('ok', 'Up to date'); return;
      }
      if (remoteChanged && localChanged) { // both sides changed since the last sync
        setStatus('conflict', 'Supabase and this device both have changes');
        host.conflict({ remoteBy: info.updated_by_email, remoteAt: info.updated_at, remoteRev: info.version, localRev: st._rev });
        return;
      }
      setStatus('ok', 'Up to date');
    } catch (e) {
      if (e.conflict && !opts.retried) retry = true;
      else if (e.message === 'offline' || navigator.onLine === false) setStatus('offline', 'Offline — changes stay on this device until you are back online');
      else setStatus('error', e.message);
    } finally {
      busy = false;
      if (retry) sync({ retried: true });
      else if (again) { again = false; sync(); }
    }
  }
  /** After each change on this device: save a few seconds later. */
  function changed() {
    if (!host || !signedIn()) return;
    clearTimeout(timer); setStatus('pending', 'Changes waiting to save…');
    timer = setTimeout(() => sync(), 2500);
  }
  function wire() {
    clearInterval(pollTimer); pollTimer = setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 60000);
    if (wired) return; wired = true;
    window.addEventListener('focus', () => sync());
    window.addEventListener('online', () => sync());
  }

  async function boot(h) {
    host = h;
    let view = false;
    try { view = await handleRedirect(); } catch (e) { setStatus('error', e.message); }
    if (signedIn() && configured()) { wire(); await sync(); loadMembers(); }
    else setStatus('off', configured() ? 'Not signed in' : 'Shared data is not set up (Settings > Shared data)');
    return view;
  }

  root.MHM = root.MHM || {};
  root.MHM.Cloud = {
    boot, sync, changed, signIn, signOut, resetPassword, setPassword, needsNewPassword,
    onStatus: f => { listeners.push(f); f(status); }, status: () => status,
    signedIn, supported, configured, config, setConfig, user: () => get(LS.user), household,
    members: () => members, loadMembers, addMember, removeMember,
    lastSync: () => get(LS.sync), NAME: 'Supabase',
  };
})(typeof window !== 'undefined' ? window : globalThis);
