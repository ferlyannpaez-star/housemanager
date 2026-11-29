/* Montalban Home Manager — OneDrive sync (personal Microsoft account), added 29 Nov 2026.
   Sign-in: Microsoft identity platform, authorization code + PKCE for single-page apps (no library).
   Data: the whole household (one JSON object, as on the device) saved as household.json in a OneDrive folder.
   Conflicts: each save sends the file's eTag (If-Match); if someone else saved first, the owner chooses which copy to keep.
   Works from https://… (Netlify) and http://localhost:8765 — not when index.html is opened as a file (Microsoft can't
   send the sign-in back to a file). Tokens stay in this browser's localStorage. */
(function (root) {
  'use strict';
  // Application (client) ID from the app registration (Microsoft Entra). Can also be set in Settings on each device.
  const DEFAULT_CLIENT_ID = '';
  const AUTH = 'https://login.microsoftonline.com/consumers/oauth2/v2.0'; // personal Microsoft accounts
  const GRAPH = 'https://graph.microsoft.com/v1.0';
  const SCOPES = 'openid profile offline_access User.Read Files.ReadWrite.All';
  const FOLDER = 'Home Manager', FILE = 'household.json';
  const LS = { client: 'mhm.ms.clientId', tok: 'mhm.ms.tokens', pkce: 'mhm.ms.pkce', loc: 'mhm.ms.location', sync: 'mhm.ms.sync', user: 'mhm.ms.user' };

  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
  const listeners = [];
  let status = { state: 'off', text: 'Not connected to OneDrive' }, host = null, timer = null, busy = false, pollTimer = null;
  const setStatus = (state, text) => { status = { state, text, at: new Date().toISOString() }; listeners.forEach(f => { try { f(status); } catch (e) { /* ignore */ } }); };

  const clientId = () => (localStorage.getItem(LS.client) || DEFAULT_CLIENT_ID || '').trim();
  const supported = () => /^https?:$/.test(location.protocol);
  const redirectUri = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const signedIn = () => !!(get(LS.tok) || {}).refresh;

  // ---------- PKCE helpers ----------
  const b64url = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const randomStr = n => b64url(crypto.getRandomValues(new Uint8Array(n)));
  async function challenge(verifier) { return b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))); }

  async function signIn() {
    if (!supported()) throw new Error('Open the app from the Netlify site (or http://localhost:8765) to connect OneDrive.');
    if (!clientId()) throw new Error('Enter the Application (client) ID first (Settings > OneDrive sync).');
    const verifier = randomStr(48), st = randomStr(16);
    put(LS.pkce, { verifier, state: st, redirect: redirectUri(), view: (host && host.currentView && host.currentView()) || '' });
    const q = new URLSearchParams({ client_id: clientId(), response_type: 'code', redirect_uri: redirectUri(), response_mode: 'query', scope: SCOPES, state: st, code_challenge: await challenge(verifier), code_challenge_method: 'S256', prompt: 'select_account' });
    location.assign(AUTH + '/authorize?' + q.toString());
  }
  async function tokenRequest(params) {
    const res = await fetch(AUTH + '/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(Object.assign({ client_id: clientId(), scope: SCOPES }, params)) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error_description ? j.error_description.split('\r\n')[0] : 'Sign-in failed (' + res.status + ')');
    const t = { access: j.access_token, refresh: j.refresh_token || (get(LS.tok) || {}).refresh, exp: Date.now() + (Number(j.expires_in) || 3600) * 1000 - 60000 };
    put(LS.tok, t); return t;
  }
  /** Back from Microsoft: swap the one-time code for tokens and tidy the address bar. */
  async function handleRedirect() {
    const p = new URLSearchParams(location.search); if (!p.has('code') && !p.has('error')) return false;
    const saved = get(LS.pkce); put(LS.pkce, null);
    history.replaceState(null, '', location.pathname);
    if (p.has('error')) throw new Error('Microsoft sign-in was cancelled or refused: ' + (p.get('error_description') || p.get('error')));
    if (!saved || saved.state !== p.get('state')) throw new Error('Sign-in reply did not match this browser. Please try again.');
    await tokenRequest({ grant_type: 'authorization_code', code: p.get('code'), redirect_uri: saved.redirect, code_verifier: saved.verifier });
    const me = await api('/me'); put(LS.user, { name: me.displayName || '', email: me.mail || me.userPrincipalName || '' });
    return saved.view || true;
  }
  async function accessToken() {
    const t = get(LS.tok); if (!t || !t.refresh) throw new Error('Not signed in to Microsoft.');
    if (t.access && t.exp > Date.now()) return t.access;
    try { return (await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refresh })).access; }
    catch (e) { put(LS.tok, null); throw new Error('Microsoft sign-in has expired — please sign in again.'); }
  }
  async function api(path, opts) {
    opts = opts || {};
    const res = await fetch(/^https:/.test(path) ? path : GRAPH + path, Object.assign({}, opts, { headers: Object.assign({ Authorization: 'Bearer ' + await accessToken() }, opts.headers || {}) }));
    if (opts.raw) return res;
    if (!res.ok) { const j = await res.json().catch(() => ({})); const err = new Error((j.error && j.error.message) || ('OneDrive error ' + res.status)); err.status = res.status; throw err; }
    return res.status === 204 ? null : res.json();
  }

  // ---------- where the household file lives ----------
  const loc = () => get(LS.loc) || { own: true, label: 'My OneDrive › ' + FOLDER };
  // /me/drive/root:/Home Manager/household.json   (+ ':/content' etc. for actions)
  const fileUrl = suffix => { const l = loc(); const base = l.own ? `/me/drive/root:/${encodeURIComponent(FOLDER)}/${FILE}` : `/drives/${l.driveId}/items/${l.folderId}:/${FILE}`; return suffix ? base + ':' + suffix : base; };
  /** Use a folder someone shared with you (paste its OneDrive share link). */
  async function useSharedFolder(link) {
    const enc = 'u!' + btoa(unescape(encodeURIComponent(link.trim()))).replace(/=+$/, '').replace(/\//g, '_').replace(/\+/g, '-');
    const it = await api('/shares/' + enc + '/driveItem');
    if (!it.folder) throw new Error('That link is not a folder. Share the "' + FOLDER + '" folder itself.');
    const remote = it.remoteItem || it;
    put(LS.loc, { own: false, driveId: (remote.parentReference || it.parentReference).driveId, folderId: remote.id || it.id, label: 'Shared folder › ' + it.name + (it.createdBy && it.createdBy.user ? ' (' + it.createdBy.user.displayName + ')' : '') });
    put(LS.sync, null);
  }
  function useOwnFolder() { put(LS.loc, null); put(LS.sync, null); }

  // ---------- read / write ----------
  async function readRemote() {
    let meta;
    try { meta = await api(fileUrl()); } catch (e) { if (e.status === 404) return null; throw e; }
    const res = await fetch(meta['@microsoft.graph.downloadUrl']);
    if (!res.ok) throw new Error('Could not download the household file (' + res.status + ').');
    return { data: await res.json(), eTag: meta.eTag, size: meta.size, modified: meta.lastModifiedDateTime, by: ((meta.lastModifiedBy || {}).user || {}).displayName || '' };
  }
  async function writeRemote(data, eTag) {
    const body = JSON.stringify(data);
    const headers = { 'Content-Type': 'application/json' }; if (eTag) headers['If-Match'] = eTag;
    // uploads over 4 MB use an upload session (photos make the file large)
    if (body.length > 3900000) return writeLarge(body, eTag);
    const res = await api(fileUrl('/content'), { method: 'PUT', headers, body, raw: true });
    if (res.status === 412) { const e = new Error('conflict'); e.conflict = true; throw e; }
    if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error((j.error && j.error.message) || ('Save failed ' + res.status)); }
    const meta = await res.json(); return { eTag: meta.eTag, size: meta.size };
  }
  async function writeLarge(body, eTag) {
    const s = await api(fileUrl('/createUploadSession'), { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, eTag ? { 'If-Match': eTag } : {}), body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'replace' } }), raw: true });
    if (s.status === 412) { const e = new Error('conflict'); e.conflict = true; throw e; }
    if (!s.ok) throw new Error('Could not start the upload (' + s.status + ').');
    const { uploadUrl } = await s.json(), bytes = new TextEncoder().encode(body), chunk = 3276800; let meta = null;
    for (let i = 0; i < bytes.length; i += chunk) {
      const part = bytes.subarray(i, Math.min(i + chunk, bytes.length));
      const r = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Range': `bytes ${i}-${i + part.length - 1}/${bytes.length}` }, body: part });
      if (!r.ok && r.status !== 202) throw new Error('Upload failed (' + r.status + ').');
      if (r.status === 200 || r.status === 201) meta = await r.json();
    }
    return { eTag: meta && meta.eTag, size: bytes.length };
  }

  const clean = s => { const c = Object.assign({}, s); delete c._persisted; c._savedAt = new Date().toISOString(); c._savedBy = (get(LS.user) || {}).name || ''; return c; };
  const mb = n => (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' MB';

  /** Bring this device and OneDrive in line. Called on start, after sign-in, on focus and every minute. */
  async function sync(opts) {
    opts = opts || {};
    if (!host || !signedIn() || busy) return;
    busy = true;
    try {
      setStatus('busy', 'Checking OneDrive…');
      const st = host.getState(), last = get(LS.sync) || {}, localChanged = (st._rev || 0) !== last.rev;
      const remote = await readRemote();
      if (!remote) { // nothing in OneDrive yet: upload this device's data
        const w = await writeRemote(clean(st), null);
        put(LS.sync, { eTag: w.eTag, rev: st._rev || 0 }); setStatus('ok', 'Saved to OneDrive (' + mb(w.size) + ')'); return;
      }
      const remoteChanged = remote.eTag !== last.eTag;
      if (opts.force === 'push' || (!remoteChanged && localChanged)) {
        const w = await writeRemote(clean(st), remote.eTag);
        put(LS.sync, { eTag: w.eTag, rev: st._rev || 0 }); setStatus('ok', 'Saved to OneDrive (' + mb(w.size) + ')'); return;
      }
      if (opts.force === 'pull' || (remoteChanged && !localChanged)) {
        host.setState(remote.data, 'Loaded from OneDrive' + (remote.by ? ' (saved by ' + remote.by + ')' : ''));
        put(LS.sync, { eTag: remote.eTag, rev: (host.getState()._rev || 0) }); setStatus('ok', 'Up to date with OneDrive'); return;
      }
      if (remoteChanged && localChanged) { // both sides changed since the last sync
        setStatus('conflict', 'OneDrive and this device both have changes');
        host.conflict({ remoteBy: remote.by, remoteAt: remote.modified, remoteRev: remote.data._rev, localRev: st._rev });
        return;
      }
      setStatus('ok', 'Up to date with OneDrive');
    } catch (e) {
      if (e.conflict) { busy = false; return sync(); }
      setStatus(navigator.onLine === false ? 'offline' : 'error', navigator.onLine === false ? 'Offline — changes stay on this device until you are back online' : e.message);
    } finally { busy = false; }
  }
  /** After each change on this device: save to OneDrive a few seconds later. */
  function changed() {
    if (!host || !signedIn()) return;
    clearTimeout(timer); setStatus('pending', 'Changes waiting to save to OneDrive…');
    timer = setTimeout(() => sync(), 2500);
  }

  async function boot(h) {
    host = h;
    let view = false;
    try { view = await handleRedirect(); } catch (e) { setStatus('error', e.message); }
    if (signedIn()) {
      await sync();
      clearInterval(pollTimer); pollTimer = setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 60000);
      window.addEventListener('focus', () => sync());
      window.addEventListener('online', () => sync());
    } else if (!clientId()) setStatus('off', 'OneDrive sync is not set up (Settings > OneDrive sync)');
    else setStatus('off', supported() ? 'Not signed in to OneDrive' : 'OneDrive sync works from the Netlify site, not from a file');
    return view;
  }
  function signOut() {
    [LS.tok, LS.user, LS.sync].forEach(k => put(k, null)); clearInterval(pollTimer);
    setStatus('off', 'Signed out of OneDrive — this device keeps its own copy');
  }

  root.MHM = root.MHM || {};
  root.MHM.Cloud = {
    boot, sync, changed, signIn, signOut, useSharedFolder, useOwnFolder,
    onStatus: f => { listeners.push(f); f(status); }, status: () => status,
    signedIn, supported, user: () => get(LS.user), location: () => loc(), clientId, redirectUri,
    setClientId: id => { try { localStorage.setItem(LS.client, String(id || '').trim()); } catch (e) { /* blocked */ } },
    lastSync: () => get(LS.sync), FOLDER, FILE,
  };
})(typeof window !== 'undefined' ? window : globalThis);
