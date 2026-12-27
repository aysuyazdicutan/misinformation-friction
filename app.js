/*
 * app.js — screens, share flows (A/B/C/D), vibration, event log, CSV export.
 * Depends on: posts.js (window.POST_SETS).
 *
 * Conditions:
 *   A — standard:          Share -> shared at once. No vibration.
 *   B — notice + 2 Hz:     Share -> top notice "You haven't checked the source." -> Cancel / Share anyway,
 *                          pulsed vibration at hzB.
 *   C — notice + 6 Hz:     same notice as B, pulsed vibration at hzC.
 *   D — notice only:       same notice as B, never vibrates.
 * B, C and D are identical except for the vibration (pulse rate set on the setup screen; none in D).
 * If the post's source was already opened in the part, B/C/D share at once: no notice, no vibration.
 * "View source" opens the real news article in a new tab; time away is logged on return.
 */
(function () {
  'use strict';

  // =====================================================================
  // STRINGS — every user-visible text lives here.
  // =====================================================================
  const STRINGS = {
    // Setup (researcher)
    setupTitle: 'Researcher setup',
    placeholderWarning: 'Placeholder posts are loaded (posts.js). Replace them with the real content before the study.',
    setsWarning: 'Post sets problem: {msg}',
    resumeTitle: 'Unfinished session',
    resumeInfo: 'Participant {pid}, session {sid} — stopped at: {where}.',
    resumeBtn: 'Resume this session',
    pidLabel: 'Participant number',
    planEmpty: 'Enter a participant number to see the plan.',
    planHeader: 'Order {order} · rotation {rot}',
    planBlock: 'Part', planCond: 'Condition', planSet: 'Post set',
    condName: { A: 'A — standard (no vibration)', B: 'B — source notice + {hz} Hz', C: 'C — source notice + {hz} Hz', D: 'D — source notice, no vibration' },
    vibTitle: 'Vibration (conditions B and C)',
    vibToggle: 'Vibration on',
    vibSupported: 'This browser supports vibration.',
    vibUnsupported: 'This browser does NOT support vibration — B and C will not vibrate here. Use Android Chrome.',
    vibOffWarning: 'Vibration is off: B and C will not vibrate.',
    hzBLabel: 'B pulse rate (Hz)',
    hzCLabel: 'C pulse rate (Hz)',
    promptPulsesLabel: 'Pulses when the notice opens',
    vibPreview: 'B: {bOn} ms on / {bOn} ms off · C: {cOn} ms on / {cOn} ms off',
    testBPrompt: 'Test B notice',
    testCPrompt: 'Test C notice',
    vibTestResult: 'navigator.vibrate returned: {r}',
    startBtn: 'Start session',
    demoBtn: 'Final demo',
    demoNoticeLabel: 'Show source notice in the demo',
    demoHzLabel: 'Demo pulse rate (Hz)',
    demoPreview: 'Demo: {on} ms on / {on} ms off',
    testDemoPrompt: 'Test demo notice',
    demoHintOn: 'Endless feed with all posts, behaves like condition C with a {hz} Hz ({on} ms on / {on} ms off) vibration when the notice opens. Nothing is saved. Reload the page to leave.',
    demoHintOff: 'Endless feed with all posts, behaves like condition A: no notice, no vibration, Share shares directly. Nothing is saved. Reload the page to leave.',
    dataTitle: 'Data',
    dataInfo: 'Export uses the most recent session ({sid}). {n} sessions stored on this phone.',
    dataNone: 'No sessions stored yet.',
    exportRaw: 'Export CSV (raw events)',
    exportSummary: 'Export CSV (summary per post)',
    exportAll: 'Export all sessions (raw)',
    clearData: 'Clear all data…',
    clearConfirm: 'Delete ALL stored sessions from this phone? Export first — this cannot be undone.',
    nothingToExport: 'No session to export yet.',
    leaveWarning: 'A session is running. Leave anyway?',

    // Block intro (B and C share the same text: only vibration differs)
    introPart: 'Part {n} of 4',
    introTitle: 'Before you start',
    introA: 'In this part, sharing works the usual way: tap Share and the post is shared.',
    introB: 'In this part, when you tap Share you may see a short notice before the post is shared.',
    introC: 'In this part, when you tap Share you may see a short notice before the post is shared.',
    introD: 'In this part, when you tap Share you may see a short notice before the post is shared.',
    introCommon: 'Scroll through the feed and share any posts you would normally share. You can open a post’s source at any time; it opens in a new tab, and the back button brings you here. When you are done, tap “Finish this feed”.',
    introBegin: 'Begin',

    // Feed
    feedTitle: 'Feed',
    viewSource: 'View source',
    share: 'Share',
    repost: 'Repost',
    reposted: 'Reposted',
    shared: 'Shared ✓',
    sharedToast: 'Shared',
    unsharedToast: 'Share undone',
    shortSourceWarning: 'Are you sure you read the whole source? You may have missed something!',
    sharedAria: 'Shared. Tap again to undo',
    repostedAria: 'Reposted. Tap again to undo',
    finishFeed: 'Finish this feed',
    finishFeedAgain: 'Tap again to finish',
    postAria: 'Post by {author}',

    cancel: 'Cancel',

    // Source notice (B and C — identical)
    promptTitle: 'You haven’t checked the source.',
    shareAnyway: 'Share anyway',

    // Google Forms (consent at the start, a questionnaire after each part, a final one at the end)
    formConsentTitle: 'Consent form',
    formConsentText: 'Please read and fill in the consent form below. When you have submitted it, tap the button at the bottom.',
    formPartTitle: 'Questions about part {n}',
    formPartText: 'Please answer a few questions about the part you just finished. When you have submitted the form, tap the button at the bottom.',
    formFinalTitle: 'Final questions',
    formFinalText: 'Almost done: please fill in this last questionnaire. When you have submitted it, tap the button at the bottom.',
    formInfo: 'Participant number: {pid}',
    formInfoPart: 'Participant number: {pid} · Part {n}',
    formOpenTab: 'Form not loading? Open it in a new tab',
    formContinue: 'I submitted the form — continue',
    formContinueAgain: 'Tap again to continue',

    // Block end
    blockEndTitle: 'Part {n} finished',
    blockEndText: 'Please tell the researcher.',
    researcherContinue: 'Researcher: continue',

    // Debrief
    debriefTitle: 'About the posts you saw',
    debriefIntro: 'Every news story in this study appeared twice: once with an accurate headline and once with a misleading one. Here are the misleading headlines, with what the articles actually say:',
    debriefOutro: 'The articles are real, but the accounts are fictional and the misleading headlines were written for this research. Thank you for taking part!',
    debriefDone: 'Finish',
    debriefClaim: 'Post: “{text}”',

    // End
    endTitle: 'Thank you!',
    endText: 'The session is complete. Please hand the phone back to the researcher.',
    backToSetup: 'Back to setup',

    // Phase names (resume info)
    phase: { consent: 'consent form', survey: 'questionnaire after part {n}', final: 'final questionnaire', intro: 'part {n} intro', feed: 'part {n} feed', blockEnd: 'end of part {n}', debrief: 'debrief', done: 'finished' }
  };

  function t(key, vars) {
    let s = key.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, STRINGS);
    if (s == null) { console.warn('Missing string', key); return key; }
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  // =====================================================================
  // Constants & helpers
  // =====================================================================
  // Balanced Latin square (Williams): each condition is in each position once and follows
  // every other condition once across the four orders.
  const ORDERS = ['ABDC', 'BCAD', 'CDBA', 'DACB'];
  const CONDS = ['A', 'B', 'C', 'D'];
  const SETS = ['S1', 'S2', 'S3', 'S4'];
  const LS_SETTINGS = 'mf_settings';
  const LS_ACTIVE = 'mf_active';
  const LS_PREFIX = 'mf_session_';
  const VIB_SUPPORTED = 'vibrate' in navigator;

  // Google Forms shown inside the app (iframe). consent: start of every session;
  // part: after each of the 3 parts; final: after the last part, before the debrief.
  const FORMS = {
    consent: 'https://docs.google.com/forms/d/e/1FAIpQLSdwddI7po3QA6EiKwlw8XbRohdIjPbeZgOR2gbEBh-f-MI0zA/viewform?embedded=true',
    part: 'https://docs.google.com/forms/d/e/1FAIpQLSf7iSKov2Yg1XbL5dqolIUJ4MRYatfX2PepTVIXTSYh0nLscA/viewform?embedded=true',
    final: 'https://docs.google.com/forms/d/e/1FAIpQLSdaXVctOyj2dFz6outXCbV0TP2KZLD3dzDFKh7sY92LauCtwg/viewform?embedded=true'
  };
  const FORM_PHASES = { consent: 'consent', survey: 'part', final: 'final' };

  const $ = function (id) { return document.getElementById(id); };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { console.error('localStorage write failed', e); return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

  function computePlan(pid) {
    const order = ORDERS[(pid - 1) % 4];
    const rot = Math.floor((pid - 1) / 6) % 4;
    return {
      order: order, rot: rot,
      blocks: order.split('').map(function (c, i) {
        return { block: i + 1, condition: c, set: SETS[(CONDS.indexOf(c) + rot) % 4] };
      })
    };
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let r = Math.imul(a ^ a >>> 15, 1 | a);
      r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
      return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seed) {
    const rnd = mulberry32(seed);
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  const POST_BY_ID = {};
  Object.keys(window.POST_SETS || {}).forEach(function (s) {
    window.POST_SETS[s].forEach(function (p) { POST_BY_ID[p.id] = p; });
  });

  // Feed order: seeded shuffle, re-drawn (deterministically) until no two posts of the
  // same story sit next to each other.
  function feedOrder(ids, seed) {
    function ok(a) {
      for (let i = 1; i < a.length; i++) if (POST_BY_ID[a[i]].story === POST_BY_ID[a[i - 1]].story) return false;
      return true;
    }
    let a = ids;
    for (let k = 0; k < 500; k++) {
      a = seededShuffle(ids, seed + k * 7919);
      if (ok(a)) return a;
    }
    // Fallback (practically never reached): first version of every story, then the second ones.
    // With at least 2 stories this never puts two versions of one story next to each other.
    const first = [], second = [], seenStory = {};
    seededShuffle(ids, seed).forEach(function (id) {
      const st = POST_BY_ID[id].story;
      (seenStory[st] ? second : first).push(id); seenStory[st] = true;
    });
    return first.concat(second);
  }

  // Every set: same size, each story with exactly one 'true' and one 'misleading' post,
  // STORIES_PER_SET stories (from posts.js), and the same topics (one story per topic) in every set.
  function validateSets() {
    const problems = [];
    const seen = {};
    const sizes = [];
    const topicUse = {};   // topic -> number of sets that include it
    SETS.forEach(function (s) {
      const arr = (window.POST_SETS || {})[s];
      if (!Array.isArray(arr)) { problems.push(s + ' missing'); return; }
      sizes.push(arr.length);
      const stories = {};
      arr.forEach(function (p) {
        if (seen[p.id]) problems.push('duplicate id ' + p.id);
        seen[p.id] = true;
        if (!p.url) problems.push(p.id + ' has no url');
        (stories[p.story] = stories[p.story] || []).push(p.veracity);
      });
      Object.keys(stories).forEach(function (k) {
        const v = stories[k].slice().sort().join('+');
        if (v !== 'misleading+true') problems.push(s + ' story "' + k + '" needs one true and one misleading post (has: ' + v + ')');
      });
      const nStories = Object.keys(stories).length;
      if (window.STORIES_PER_SET && nStories !== window.STORIES_PER_SET) problems.push(s + ' has ' + nStories + ' stories (expected ' + window.STORIES_PER_SET + ')');
      const topicOf = {};
      arr.forEach(function (p) { topicOf[p.story] = p.topic; });
      const topics = Object.keys(topicOf).map(function (k) { return topicOf[k]; }).sort();
      if (topics.some(function (x, i) { return i && x === topics[i - 1]; })) problems.push(s + ' has more than one story for a topic');
      topics.filter(function (x, i) { return x !== topics[i - 1]; }).forEach(function (x) { topicUse[x] = (topicUse[x] || 0) + 1; });
    });
    // 4 sets cannot all share the same 3 topics, so instead every used topic must appear in equally many sets.
    const uses = Object.keys(topicUse).map(function (k) { return topicUse[k]; });
    if (uses.some(function (n) { return n !== uses[0]; })) problems.push('topics are not balanced across sets: ' + Object.keys(topicUse).map(function (k) { return k + ' in ' + topicUse[k]; }).join(', '));
    const keep = window.KEEP_TOPICS || [];
    keep.forEach(function (k) { if (!topicUse[k]) problems.push('kept topic "' + k + '" is in no set'); });
    if (sizes.length && sizes.some(function (n) { return n !== sizes[0]; })) problems.push('sets have different sizes: ' + sizes.join(' / '));
    return problems;
  }

  function initials(name) {
    return name.split(/\s+/).filter(function (w) { return /^[\p{L}\p{N}]/u.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  // Avatar colour derived from the handle, so each account keeps the same colour.
  const AVATAR_COLORS = ['#1d4ed8', '#047857', '#b45309', '#7c3aed', '#be123c', '#0f766e', '#475569', '#9333ea'];
  function avatar(p, small) {
    let h = 0;
    for (let i = 0; i < p.handle.length; i++) h = (h * 31 + p.handle.charCodeAt(i)) >>> 0;
    const a = el('div', { class: 'avatar' + (small ? ' sm' : ''), 'aria-hidden': 'true', text: initials(p.author) });
    a.style.background = AVATAR_COLORS[h % AVATAR_COLORS.length];
    return a;
  }

  // One line: Name  @handle · time
  function postHeader(p) {
    const parts = [el('b', { class: 'name', text: p.author }), el('span', { class: 'handle', text: p.handle })];
    if (p.time) parts.push(el('span', { class: 'handle', text: '· ' + p.time }));
    return el('div', { class: 'tweet-head' }, parts);
  }

  // Compact post (prompt screen and source page): small avatar + header, then text.
  function renderMiniPost(container, p) {
    container.textContent = '';
    container.appendChild(el('div', { class: 'mini-head' }, [avatar(p, true), postHeader(p)]));
    container.appendChild(el('p', { class: 'tweet-text', text: p.text }));
  }

  // Simple line icons (decorative). Paths are original, drawn on a 24×24 grid.
  const ICONS = {
    reply: 'M4 5.5h16v10.5H10l-5 4v-4H4z',
    repost: 'M7 6h10.5v6M14.5 9l3 3 3-3M17 18H6.5v-6M9.5 15l-3-3-3 3',
    like: 'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z',
    views: 'M5 20v-7M10 20V5M15 20v-10M20 20v-4',
    share: 'M12 15V4M7.5 8.5 12 4l4.5 4.5M5 13v6.5h14V13',
    check: 'M5 12.5l4.5 4.5L19 7.5'
  };
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'ico');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', ICONS[name]);
    svg.appendChild(path);
    return svg;
  }
  function decoIcon(name) {
    const s = el('span', { class: 'deco-ico', 'aria-hidden': 'true' });
    s.appendChild(icon(name));
    return s;
  }

  // =====================================================================
  // Settings & session state (persisted to localStorage)
  // =====================================================================
  const VIB_DEFAULTS = { hzB: 2, hzC: 6, promptPulses: 1, demoHz: 2 };
  const settings = Object.assign({ vib: true, demoNotice: true }, VIB_DEFAULTS, JSON.parse(lsGet(LS_SETTINGS) || '{}'));
  function saveSettings() { lsSet(LS_SETTINGS, JSON.stringify(settings)); }

  let session = null;
  /* session = { id, pid, plan, startEpoch, blockIdx, phase, finishedAt,
                 blocks: [{ order:[postId], shared:[postId], visible:[postId], startEpoch }], seq, events:[] }
     phase: 'consent' | 'intro' | 'feed' | 'survey' | 'blockEnd' | 'final' | 'debrief' | 'done' */

  function saveSession() {
    if (!session || session.demo) return; // demo runs in memory only
    if (!lsSet(LS_PREFIX + session.id, JSON.stringify(session))) {
      toast('⚠ Could not save log (storage full?) — export now.');
    }
    lsSet(LS_ACTIVE, session.id);
  }
  function loadSession(id) {
    const raw = id ? lsGet(LS_PREFIX + id) : null;
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function allSessionIds() {
    const ids = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LS_PREFIX) === 0) ids.push(k.slice(LS_PREFIX.length));
      }
    } catch (e) { /* ignore */ }
    return ids;
  }

  function curBlock() {
    if (!session || ['consent', 'final', 'debrief', 'done'].indexOf(session.phase) >= 0) return null;
    return session.plan.blocks[session.blockIdx] || null;
  }
  function cond() { const b = curBlock(); return b ? b.condition : null; }
  function blockState() { return session.blocks[session.blockIdx]; }

  // =====================================================================
  // Event log
  // =====================================================================
  const RAW_COLS = ['participant', 'session_id', 'seq', 'timestamp_iso', 't_ms', 'block', 'condition', 'post_set',
    'post_id', 'post_index', 'veracity', 'event', 'value_ms', 'detail', 'vib_enabled', 'vib_supported', 'vib_hz'];

  function log(event, o) {
    if (!session) return;
    o = o || {};
    const b = curBlock();
    const pid = o.post_id || '';
    const post = pid ? POST_BY_ID[pid] : null;
    let idx = '';
    if (pid && b) {
      const i = session.blocks[session.blockIdx].order.indexOf(pid);
      if (i >= 0) idx = i + 1;
    }
    const e = {
      participant: session.pid,
      session_id: session.id,
      seq: ++session.seq,
      timestamp_iso: new Date().toISOString(),
      t_ms: Date.now() - session.startEpoch,
      block: b ? b.block : '',
      condition: b ? b.condition : '',
      post_set: b ? b.set : '',
      post_id: pid,
      post_index: idx,
      veracity: post ? post.veracity : '',
      event: event,
      value_ms: o.value_ms == null ? '' : Math.round(o.value_ms),
      detail: o.detail == null ? '' : String(o.detail),
      vib_enabled: settings.vib ? 1 : 0,
      vib_supported: VIB_SUPPORTED ? 1 : 0,
      vib_hz: b ? condHz(b.condition) : ''
    };
    session.events.push(e);
    saveSession();
    return e;
  }

  // =====================================================================
  // Vibration — the ONLY place navigator.vibrate is called during a session.
  // A never vibrates. B and C vibrate with the same pulse counts; only the pulse rate (Hz) differs.
  // "Hz" = how many times per second the motor switches on (50% duty cycle):
  //   2 Hz -> 250 ms on / 250 ms off ; 6 Hz -> 83 ms on / 83 ms off.
  // =====================================================================
  function clampNum(v, min, max, step, fallback) {
    let n = parseFloat(v);
    if (!Number.isFinite(n)) n = fallback;
    n = Math.round(n / step) * step;
    return Math.min(max, Math.max(min, n));
  }
  function halfPeriodMs(hz) { return Math.round(1000 / (2 * hz)); }
  function buildPattern(hz, pulses) {
    const on = halfPeriodMs(hz);
    if (pulses <= 1) return [on];
    const p = [];
    for (let i = 0; i < pulses; i++) { if (i) p.push(on); p.push(on); }
    return p;
  }
  // Vibration settings in force: frozen into the session at start, else the current setup values.
  function vibCfg() { return (session && session.vib) || settings; }
  function condHz(c) { return c === 'B' ? vibCfg().hzB : c === 'C' ? vibCfg().hzC : ''; }

  function haptic(kind, postId) {
    const c = cond();
    if (c !== 'B' && c !== 'C') return; // guarantees: no vibration in A or D (or outside a block)
    const hz = condHz(c);
    const pattern = buildPattern(hz, vibCfg().promptPulses);
    const pat = JSON.stringify(pattern);
    const tag = '|' + hz + 'Hz';
    if (!settings.vib) { log('vibrate', { post_id: postId, detail: kind + '|' + pat + '|skipped:disabled' + tag }); return; }
    if (!VIB_SUPPORTED) { log('vibrate', { post_id: postId, detail: kind + '|' + pat + '|skipped:unsupported' + tag }); return; }
    let r;
    try { r = navigator.vibrate(pattern); } catch (e) { r = 'error:' + e.message; }
    log('vibrate', { post_id: postId, detail: kind + '|' + pat + '|' + r + tag });
  }

  // =====================================================================
  // Screens & overlays
  // =====================================================================
  const SCREENS = ['setup', 'form', 'intro', 'feed', 'blockend', 'debrief', 'end'];
  function showScreen(name) {
    SCREENS.forEach(function (s) { $('screen-' + s).hidden = s !== name; });
    window.scrollTo(0, 0);
  }
  function updateBodyLock() {
    // The B/C notice is a banner: the feed behind it stays visible and scrollable.
    document.body.classList.remove('overlay-open');
  }
  function showOverlay(id, on) { $(id).hidden = !on; updateBodyLock(); }

  let toastTimer = 0;
  function toast(msg, ms, variant) {
    const n = $('toast');
    n.textContent = msg; n.hidden = false;
    n.classList.toggle('toast-warn', variant === 'warn');
    // The warning sits at the top; if the B/C/D notice banner is open, place it just below so it doesn't hide it.
    n.style.top = (variant === 'warn' && promptOpen()) ? Math.round(document.querySelector('#ov-prompt .notice').getBoundingClientRect().bottom + 8) + 'px' : '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { n.hidden = true; }, ms || 1600);
  }

  function fillStaticStrings() {
    document.querySelectorAll('[data-s]').forEach(function (n) { n.textContent = t(n.getAttribute('data-s')); });
  }

  // =====================================================================
  // Setup screen
  // =====================================================================
  function parsePid() {
    const v = parseInt($('pidInput').value, 10);
    return Number.isFinite(v) && v >= 1 ? v : null;
  }

  function renderPlanPreview() {
    const pid = parsePid();
    const box = $('planPreview');
    box.textContent = '';
    $('btnStart').disabled = !pid;
    if (!pid) { box.appendChild(el('p', { class: 'muted', text: t('planEmpty') })); return; }
    const plan = computePlan(pid);
    box.appendChild(el('p', { class: 'muted', text: t('planHeader', { order: plan.order, rot: plan.rot }) }));
    const tbl = el('table');
    tbl.appendChild(el('tr', null, [el('th', { text: t('planBlock') }), el('th', { text: t('planCond') }), el('th', { text: t('planSet') })]));
    plan.blocks.forEach(function (b) {
      tbl.appendChild(el('tr', null, [el('td', { text: String(b.block) }), el('td', { text: t('condName.' + b.condition, { hz: condHz(b.condition) }) }), el('td', { text: b.set })]));
    });
    box.appendChild(tbl);
  }

  function renderVibStatus() {
    $('vibSupport').textContent = VIB_SUPPORTED ? t('vibSupported') : t('vibUnsupported');
    $('vibSupport').className = VIB_SUPPORTED ? 'muted' : 'warn';
    $('vibOffWarning').hidden = settings.vib || !VIB_SUPPORTED;
    $('vibOffWarning').textContent = t('vibOffWarning');
    $('vibPreview').textContent = t('vibPreview', { bOn: halfPeriodMs(settings.hzB), cOn: halfPeriodMs(settings.hzC) });
    renderDemoStatus();
  }
  function renderDemoStatus() {
    if (!$('demoHint')) return; // older cached index.html
    const on = halfPeriodMs(settings.demoHz);
    $('demoPreview').textContent = t('demoPreview', { on: on });
    $('demoHint').textContent = settings.demoNotice ? t('demoHintOn', { hz: settings.demoHz, on: on }) : t('demoHintOff');
    $('demoHzInput').disabled = !settings.demoNotice;
    $('btnTestDemoPrompt').disabled = !settings.demoNotice || !VIB_SUPPORTED;
  }

  // Read the four vibration inputs, clamp them, save, and show the clamped values back.
  const VIB_INPUTS = [
    { id: 'hzBInput', key: 'hzB', min: 1, max: 20, step: 0.5 },
    { id: 'hzCInput', key: 'hzC', min: 1, max: 20, step: 0.5 },
    { id: 'promptPulsesInput', key: 'promptPulses', min: 1, max: 20, step: 1 },
    { id: 'demoHzInput', key: 'demoHz', min: 1, max: 20, step: 0.5 }
  ];
  function readVibInputs(writeBack) {
    VIB_INPUTS.forEach(function (f) {
      if (!$(f.id)) return; // older cached index.html
      const raw = $(f.id).value;
      if (!writeBack && raw === '') return; // still typing
      settings[f.key] = clampNum(raw, f.min, f.max, f.step, VIB_DEFAULTS[f.key]);
      if (writeBack) $(f.id).value = settings[f.key];
    });
    saveSettings();
    renderVibStatus();
    renderPlanPreview();
  }
  function testVibration(c, kind) {
    readVibInputs(true);
    const hz = c === 'B' ? settings.hzB : c === 'demo' ? settings.demoHz : settings.hzC;
    const pattern = buildPattern(hz, settings.promptPulses);
    const r = navigator.vibrate(pattern);
    $('vibTestResult').textContent = t('vibTestResult', { r: r }) + ' · ' + hz + ' Hz · ' + JSON.stringify(pattern);
  }

  function renderSetupData() {
    const ids = allSessionIds();
    const last = lsGet(LS_ACTIVE);
    $('dataInfo').textContent = ids.length ? t('dataInfo', { sid: last || '—', n: ids.length }) : t('dataNone');
    const s = loadSession(last);
    const canResume = s && s.phase !== 'done';
    $('resumePanel').hidden = !canResume;
    if (canResume) {
      const where = t('phase.' + s.phase, { n: s.blockIdx + 1 });
      $('resumeInfo').textContent = t('resumeInfo', { pid: s.pid, sid: s.id, where: where });
    }
  }

  function renderSetup() {
    $('vibToggle').checked = !!settings.vib;
    if ($('demoNoticeToggle')) $('demoNoticeToggle').checked = !!settings.demoNotice;
    VIB_INPUTS.forEach(function (f) { if ($(f.id)) $(f.id).value = settings[f.key]; });
    ['btnTestBPrompt', 'btnTestCPrompt'].forEach(function (id) { $(id).disabled = !VIB_SUPPORTED; });
    renderVibStatus();
    if (window.POSTS_ARE_PLACEHOLDER) { $('placeholderWarning').hidden = false; $('placeholderWarning').textContent = t('placeholderWarning'); }
    const probs = validateSets();
    if (probs.length) { $('setsWarning').hidden = false; $('setsWarning').textContent = t('setsWarning', { msg: probs.join('; ') }); }
    renderPlanPreview();
    renderSetupData();
    showScreen('setup');
  }

  // =====================================================================
  // Session lifecycle
  // =====================================================================
  function startSession(pid) {
    readVibInputs(true);
    const plan = computePlan(pid);
    const now = Date.now();
    session = {
      id: 'P' + pid + '-' + now.toString(36),
      pid: pid, plan: plan, startEpoch: now,
      vib: { hzB: settings.hzB, hzC: settings.hzC, promptPulses: settings.promptPulses },
      blockIdx: 0, phase: 'consent', finishedAt: null, seq: 0, events: [],
      blocks: plan.blocks.map(function (b) {
        const ids = window.POST_SETS[b.set].map(function (p) { return p.id; });
        return { order: feedOrder(ids, pid * 1000 + b.block), shared: [], visible: [] };
      })
    };
    log('session_start', { detail: 'order=' + plan.order + ';rot=' + plan.rot + ';plan=' + plan.blocks.map(function (b) { return b.condition + ':' + b.set; }).join(',') + ';placeholder=' + (window.POSTS_ARE_PLACEHOLDER ? 1 : 0) + ';hzB=' + session.vib.hzB + ';hzC=' + session.vib.hzC + ';prompt_pulses=' + session.vib.promptPulses  + ';ua=' + navigator.userAgent });
    requestWakeLock();
    goPhase();
  }

  // Final demo: every post from every set, endless (the feed repeats from the top as you scroll),
  // With the notice on it behaves like C at settings.demoHz (notice + short-source warning);
  // with the notice off it behaves like A (direct share, no vibration). Kept in memory only.
  function startDemo() {
    readVibInputs(true);
    const demoCond = settings.demoNotice ? 'C' : 'A';
    const now = Date.now();
    let ids = [];
    SETS.forEach(function (st) { ids = ids.concat((window.POST_SETS[st] || []).map(function (p) { return p.id; })); });
    // Order where no story repeats back-to-back, also across the seam where the list starts again.
    let order = ids;
    for (let k = 0; k < 200; k++) {
      order = feedOrder(ids, now + k);
      if (order.length < 2 || POST_BY_ID[order[0]].story !== POST_BY_ID[order[order.length - 1]].story) break;
    }
    session = {
      id: 'DEMO-' + now.toString(36), pid: 'DEMO', demo: true, startEpoch: now,
      plan: { order: demoCond, rot: 0, blocks: [{ block: 1, condition: demoCond, set: 'ALL' }] },
      vib: { hzB: settings.hzB, hzC: settings.demoHz, promptPulses: settings.promptPulses },
      blockIdx: 0, phase: 'feed', finishedAt: null, seq: 0, events: [],
      blocks: [{ order: order, shared: [], visible: [], startEpoch: now }]
    };
    requestWakeLock();
    renderFeed();
  }

  function resumeSession() {
    const s = loadSession(lsGet(LS_ACTIVE));
    if (!s) return;
    session = s;
    log('session_resume', { detail: 'phase=' + s.phase });
    requestWakeLock();
    goPhase(true);
  }

  function goPhase(resumed) {
    switch (session.phase) {
      case 'consent': case 'survey': case 'final': renderForm(resumed); break;
      case 'intro': renderIntro(); break;
      case 'feed': renderFeed(); break;
      case 'blockEnd': renderBlockEnd(); break;
      case 'debrief': renderDebrief(false); break;
      case 'done': showScreen('end'); break;
    }
  }

  function renderIntro() {
    const b = curBlock();
    $('introPart').textContent = t('introPart', { n: b.block });
    $('introText').textContent = t('intro' + b.condition);
    showScreen('intro');
  }

  function beginBlock() {
    session.phase = 'feed';
    blockState().startEpoch = Date.now();
    log('block_start', { detail: 'order=' + blockState().order.join(',') });
    renderFeed();
  }

  function finishBlock() {
    if (promptOpen()) shareCancel('prompt', 'finished');
    const bs = blockState();
    log('block_end', { value_ms: bs.startEpoch ? Date.now() - bs.startEpoch : null, detail: 'shared=' + bs.shared.join(',') });
    if (observer) { observer.disconnect(); observer = null; }
    session.phase = 'survey';
    saveSession();
    renderForm(false);
  }

  // ---------- Google Forms screen (consent / after each part / final) ----------
  let formArmed = false, formTimer = 0, formLoads = 0;
  function resetFormButton() { formArmed = false; clearTimeout(formTimer); $('btnFormContinue').textContent = t('formContinue'); }

  function renderForm(resumed) {
    const kind = FORM_PHASES[session.phase];
    const n = session.blockIdx + 1;
    $('formTitle').textContent = kind === 'consent' ? t('formConsentTitle') : kind === 'part' ? t('formPartTitle', { n: n }) : t('formFinalTitle');
    $('formText').textContent = kind === 'consent' ? t('formConsentText') : kind === 'part' ? t('formPartText') : t('formFinalText');
    $('formInfo').textContent = kind === 'part' ? t('formInfoPart', { pid: session.pid, n: n }) : t('formInfo', { pid: session.pid });
    $('formOpenTab').href = FORMS[kind];
    formLoads = 0;
    $('formFrame').src = FORMS[kind];
    resetFormButton();
    session.formStart = Date.now();
    log('form_shown', { detail: kind + (resumed ? '|resume' : '') });
    showScreen('form');
  }

  function onFormContinue() {
    if (!formArmed) {
      formArmed = true;
      $('btnFormContinue').textContent = t('formContinueAgain');
      formTimer = setTimeout(resetFormButton, 3000);
      return;
    }
    resetFormButton();
    const kind = FORM_PHASES[session.phase];
    // iframe loads: 1 = form opened; more = the form moved to another page or was submitted
    log('form_continue', { value_ms: session.formStart ? Date.now() - session.formStart : null, detail: kind + '|loads=' + formLoads });
    $('formFrame').src = 'about:blank';
    if (kind === 'consent') { session.phase = 'intro'; saveSession(); renderIntro(); }
    else if (kind === 'part') { session.phase = 'blockEnd'; saveSession(); renderBlockEnd(); }
    else { session.phase = 'debrief'; saveSession(); renderDebrief(true); }
  }

  function renderBlockEnd() {
    $('blockEndTitle').textContent = t('blockEndTitle', { n: session.blockIdx + 1 });
    showScreen('blockend');
  }

  function researcherContinue() {
    if (session.blockIdx < session.plan.blocks.length - 1) {
      session.blockIdx++;
      session.phase = 'intro';
      saveSession();
      renderIntro();
    } else {
      session.phase = 'final';
      saveSession();
      renderForm(false);
    }
  }

  function renderDebrief(logIt) {
    const list = $('debriefList');
    list.textContent = '';
    session.plan.blocks.forEach(function (b) {
      window.POST_SETS[b.set].forEach(function (p) {
        if (p.veracity !== 'misleading') return;
        list.appendChild(el('li', null, [
          el('p', { class: 'claim', text: t('debriefClaim', { text: p.text }) }),
          el('p', { text: p.debrief })
        ]));
      });
    });
    if (logIt) log('debrief_shown');
    showScreen('debrief');
  }

  function endSession() {
    session.phase = 'done';
    session.finishedAt = Date.now();
    log('session_end', { value_ms: Date.now() - session.startEpoch });
    releaseWakeLock();
    showScreen('end');
  }

  // =====================================================================
  // Feed
  // =====================================================================
  let observer = null;

  function renderFeed() {
    const bs = blockState();
    const list = $('feedList');
    list.textContent = '';
    if (observer) observer.disconnect();
    observer = 'IntersectionObserver' in window ? new IntersectionObserver(onIntersect, { threshold: 0.5 }) : null;

    appendPosts(bs.order);
    $('btnFinishFeed').parentNode.hidden = !!session.demo;
    resetFinishButton();
    showScreen('feed');
  }

  // Demo: when the reader gets near the bottom, the same list is appended again, so the feed
  // starts over from the first post and never ends.
  function demoScrollCheck() {
    if (!session || !session.demo || session.phase !== 'feed') return;
    if (window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 1500) appendPosts(blockState().order);
  }
  window.addEventListener('scroll', demoScrollCheck, { passive: true });

  function appendPosts(ids) {
    const list = $('feedList');
    ids.forEach(function (id) {
      const p = POST_BY_ID[id];
      const li = el('li', { class: 'tweet', 'data-id': id, 'aria-label': t('postAria', { author: p.author }) });
      const body = el('div', { class: 'tweet-body' });
      body.appendChild(postHeader(p));
      body.appendChild(el('p', { class: 'tweet-text', text: p.text }));

      // "View source" is a real link to the news article, opened in a new tab.
      const srcLink = el('a', { class: 'link-btn', href: p.url, target: '_blank', rel: 'noopener noreferrer', text: t('viewSource') });
      srcLink.addEventListener('click', function () { sourceOpened(id, 'feed'); });
      body.appendChild(srcLink);

      // Action row: reply / like / views are decorative only (no counts, to avoid social-proof
      // differences between posts). Repost and Share both start the same share flow.
      const deco = el('div', { class: 'tweet-deco' });
      deco.appendChild(decoIcon('reply'));
      const repostBtn = el('button', { type: 'button', class: 'repost-btn', 'data-repost': id, 'aria-label': t('repost') });
      repostBtn.appendChild(icon('repost'));
      repostBtn.addEventListener('click', function () { shareTap(id, 'repost'); });
      deco.appendChild(repostBtn);
      deco.appendChild(decoIcon('like'));
      deco.appendChild(decoIcon('views'));
      const shareBtn = el('button', { type: 'button', class: 'share-btn', 'data-share': id });
      shareBtn.addEventListener('click', function () { shareTap(id, 'share'); });
      body.appendChild(el('div', { class: 'tweet-actions' }, [deco, shareBtn]));

      li.appendChild(avatar(p));
      li.appendChild(body);
      list.appendChild(li);
      updateShareButton(id);
      if (observer) observer.observe(li);
      else markVisible(id);
    });
  }

  function onIntersect(entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) markVisible(en.target.getAttribute('data-id'));
    });
  }
  function markVisible(id) {
    if (!session || session.phase !== 'feed') return;
    const bs = blockState();
    if (bs.visible.indexOf(id) >= 0) return;
    bs.visible.push(id);
    log('post_visible', { post_id: id });
  }

  function updateShareButton(id) {
    const isShared = blockState().shared.indexOf(id) >= 0;
    // The demo feed repeats, so a post can be on screen more than once: update every copy.
    document.querySelectorAll('[data-share="' + id + '"]').forEach(function (btn) {
      btn.textContent = '';
      btn.setAttribute('aria-pressed', isShared ? 'true' : 'false');
      if (isShared) btn.setAttribute('aria-label', t('sharedAria')); else btn.removeAttribute('aria-label');
      btn.appendChild(icon(isShared ? 'check' : 'share'));
      btn.appendChild(el('span', { text: isShared ? t('shared').replace(' ✓', '') : t('share') }));
      btn.classList.toggle('shared', isShared);
    });
    document.querySelectorAll('[data-repost="' + id + '"]').forEach(function (rp) {
      rp.classList.toggle('shared', isShared);
      rp.setAttribute('aria-pressed', isShared ? 'true' : 'false');
      rp.setAttribute('aria-label', isShared ? t('repostedAria') : t('repost'));
    });
  }

  let finishArmed = false, finishTimer = 0;
  function resetFinishButton() { finishArmed = false; clearTimeout(finishTimer); $('btnFinishFeed').textContent = t('finishFeed'); }
  function onFinishTap() {
    if (!finishArmed) {
      finishArmed = true;
      $('btnFinishFeed').textContent = t('finishFeedAgain');
      finishTimer = setTimeout(resetFinishButton, 3000);
      return;
    }
    resetFinishButton();
    finishBlock();
  }

  // =====================================================================
  // Share flow
  // =====================================================================
  let activePostId = null;  // post currently in the prompt
  let activeEntry = null;   // which feed button started it: 'share' | 'repost'

  // Both the Share button and the Repost icon lead to the same flow (A: shared at once, B/C: prompt).
  function shareTap(id, entry) {
    if (blockState().shared.indexOf(id) >= 0) { unshare(id, entry); return; }
    if (promptOpen()) {
      if (activePostId === id) return;          // notice for this post is already showing
      shareCancel('prompt', 'replaced');        // Share on another post while the notice was open
    }
    activePostId = id;
    activeEntry = entry;
    log('share_tap', { post_id: id, detail: entry });
    if (cond() === 'A') shareComplete('direct');
    else if (sourceViewed(id)) {
      // B/C: the participant already looked at this post's source in this part,
      // so the "Did you check the source?" question is skipped and the post is shared at once.
      log('prompt_skipped', { post_id: id, detail: 'source_viewed' });
      shareComplete('source_viewed');
    }
    else openPrompt(id);
  }

  // True if this post's source page was opened in the current part (from the feed or the prompt).
  function sourceViewed(id) {
    const blockNo = curBlock().block;
    return session.events.some(function (e) {
      return e.event === 'source_open' && e.post_id === id && e.block === blockNo;
    });
  }

  function shareComplete(via) {
    const id = activePostId;
    if (!id) return;
    log('share_complete', { post_id: id, detail: via + ':' + activeEntry });
    // No vibration when the post is shared: the only vibration is when the notice opens (B, C).
    const bs = blockState();
    if (bs.shared.indexOf(id) < 0) bs.shared.push(id);
    saveSession();
    closePrompt();
    activePostId = null;
    updateShareButton(id);
    toast(t('sharedToast'));
  }

  // Tapping Share / Repost again on a shared post undoes the share (no notice, no vibration).
  function unshare(id, entry) {
    if (promptOpen()) shareCancel('prompt', 'replaced');
    const bs = blockState();
    bs.shared = bs.shared.filter(function (x) { return x !== id; });
    log('unshare', { post_id: id, detail: entry });
    saveSession();
    updateShareButton(id);
    toast(t('unsharedToast'));
  }

  function shareCancel(via, why) {
    const id = activePostId;
    if (!id) return;
    log('cancel', { post_id: id, detail: via + ':' + activeEntry + (why ? '|' + why : '') });
    closePrompt();
    activePostId = null;
    const btn = document.querySelector('[data-' + (activeEntry === 'repost' ? 'repost' : 'share') + '="' + id + '"]');
    if (btn) btn.focus();
  }


  // ---- B/C: "You haven't checked the source" notice (identical UI; only vibration Hz differs) ----
  function openPrompt(id) {
    $('btnPromptSource').href = POST_BY_ID[id].url;
    showOverlay('ov-prompt', true);
    log('prompt_shown', { post_id: id });
    haptic('prompt', id);
    $('btnPromptCancel').focus({ preventScroll: true });
  }
  function closePrompt() { showOverlay('ov-prompt', false); }
  function promptOpen() { return !$('ov-prompt').hidden; }

  // =====================================================================
  // External source (real article in a new tab)
  // source_open is logged on the tap; source_close when the participant comes back to the
  // app (page visible again), with the time away in value_ms.
  // =====================================================================
  // B/C/D only: if the participant comes back from a source in under SHORT_SOURCE_MS, a 5 s warning is shown
  // (source_short_warning), at the top of the screen. Later opens/closes of that post's source in the same part carry
  // `|after_warning` in detail, so re-visits after the warning and their duration can be analysed.
  const SHORT_SOURCE_MS = 10000;
  const SHORT_WARNING_SHOW_MS = 5000;
  let sourceState = null; // { postId, context, t0, left, afterWarning }

  function warnedBefore(id) {
    const blockNo = curBlock().block;
    return session.events.some(function (e) {
      return e.event === 'source_short_warning' && e.post_id === id && e.block === blockNo;
    });
  }

  function sourceOpened(id, context) {
    if (sourceState) closeSource('no_return'); // previous link never took the page away
    const after = warnedBefore(id);
    sourceState = { postId: id, context: context, t0: performance.now(), left: false, afterWarning: after };
    log('source_open', { post_id: id, detail: context + '|' + POST_BY_ID[id].url + (after ? '|after_warning' : '') });
  }

  function closeSource(how) {
    if (!sourceState) return;
    const s = sourceState;
    sourceState = null;
    const away = performance.now() - s.t0;
    log('source_close', { post_id: s.postId, value_ms: away, detail: s.context + (how ? '|' + how : '') + (s.afterWarning ? '|after_warning' : '') });
    // Not in condition A (control): there the source is never followed by any notice.
    if (how === 'returned' && away < SHORT_SOURCE_MS && cond() !== 'A') {
      log('source_short_warning', { post_id: s.postId, value_ms: away, detail: s.context + (s.afterWarning ? '|after_warning' : '') });
      toast(t('shortSourceWarning'), SHORT_WARNING_SHOW_MS, 'warn');
    }
  }

  // =====================================================================
  // Wake lock, visibility, unload
  // =====================================================================
  let wakeLock = null;
  function requestWakeLock() {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () { /* ignore */ });
  }
  function releaseWakeLock() { if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; } }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      if (sourceState) sourceState.left = true;
      return;
    }
    if (sourceState && sourceState.left) closeSource('returned');
    if (session && session.phase !== 'done') requestWakeLock();
  });

  window.addEventListener('beforeunload', function (e) {
    if (session && !session.demo && session.phase !== 'done') { e.preventDefault(); e.returnValue = t('leaveWarning'); return t('leaveWarning'); }
  });

  // =====================================================================
  // CSV export
  // =====================================================================
  function csvCell(v) {
    if (v == null) return '';
    const s = String(v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCSV(cols, rows) {
    return [cols.join(',')].concat(rows.map(function (r) {
      return cols.map(function (c) { return csvCell(r[c]); }).join(',');
    })).join('\r\n') + '\r\n';
  }

  function rawCSV(sessions) {
    let rows = [];
    sessions.forEach(function (s) { rows = rows.concat(s.events); });
    return toCSV(RAW_COLS, rows);
  }

  const SUM_COLS = ['participant', 'block', 'condition', 'post_set', 'post_id', 'story', 'veracity', 'source_opens', 'source_opens_from_prompt',
    'source_time_ms', 'short_source_warnings', 'reopened_after_warning', 'source_opens_after_warning', 'source_time_after_warning_ms', 'shared', 'unshares', 'shared_via', 'share_attempts', 'repost_attempts', 'prompt_skipped', 'cancels', 'decision_time_ms', 'time_from_first_view_ms'];

  function summaryCSV(s) {
    const rows = [];
    s.plan.blocks.forEach(function (b) {
      const evs = s.events.filter(function (e) { return e.block === b.block; });
      window.POST_SETS[b.set].forEach(function (p) {
        const pe = evs.filter(function (e) { return e.post_id === p.id; });
        const count = function (name, detail) {
          return pe.filter(function (e) { return e.event === name && (detail == null || e.detail === detail || e.detail.indexOf(detail + '|') === 0); }).length;
        };
        let warned = false, opensAfterWarn = 0, timeAfterWarn = 0;
        let finalShared = false, sourceTime = 0, lastTap = null, lastEntry = '', sharedVia = '', decision = '', firstView = null, firstTap = null;
        pe.forEach(function (e) {
          if (e.event === 'source_close' && e.value_ms !== '') sourceTime += Number(e.value_ms);
          if (warned && e.event === 'source_open') opensAfterWarn++;
          if (warned && e.event === 'source_close' && e.value_ms !== '') timeAfterWarn += Number(e.value_ms);
          if (e.event === 'source_short_warning') warned = true;
          if (e.event === 'post_visible' && firstView == null) firstView = e.t_ms;
          if (e.event === 'share_tap') { lastTap = e.t_ms; lastEntry = e.detail; if (firstTap == null) firstTap = e.t_ms; }
          if (e.event === 'share_complete') { sharedVia = lastEntry; finalShared = true; }
          if (e.event === 'unshare') { finalShared = false; sharedVia = ''; }
          if ((e.event === 'share_complete' || e.event === 'cancel') && lastTap != null) { decision = e.t_ms - lastTap; lastTap = null; }
        });
        rows.push({
          participant: s.pid, block: b.block, condition: b.condition, post_set: b.set, post_id: p.id, story: p.story, veracity: p.veracity,
          source_opens: count('source_open'), source_opens_from_prompt: count('source_open', 'prompt'),
          source_time_ms: sourceTime,
          short_source_warnings: count('source_short_warning'),
          reopened_after_warning: warned ? (opensAfterWarn > 0 ? 1 : 0) : '',
          source_opens_after_warning: warned ? opensAfterWarn : '',
          source_time_after_warning_ms: warned ? timeAfterWarn : '',
          shared: finalShared ? 1 : 0,
          unshares: count('unshare'),
          shared_via: sharedVia,
          share_attempts: count('share_tap'), repost_attempts: count('share_tap', 'repost'), prompt_skipped: count('prompt_skipped') > 0 ? 1 : 0, cancels: count('cancel'),
          decision_time_ms: decision,
          time_from_first_view_ms: firstView != null && firstTap != null ? firstTap - firstView : ''
        });
      });
    });
    return toCSV(SUM_COLS, rows);
  }

  function stamp() {
    const d = new Date();
    const p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes());
  }
  function download(name, text) {
    const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function exportSession(kind) {
    const s = (session && session.id === lsGet(LS_ACTIVE)) ? session : loadSession(lsGet(LS_ACTIVE));
    if (!s) { toast(t('nothingToExport')); return; }
    if (kind === 'raw') download('friction_P' + s.pid + '_raw_' + stamp() + '.csv', rawCSV([s]));
    else download('friction_P' + s.pid + '_summary_' + stamp() + '.csv', summaryCSV(s));
  }
  function exportAll() {
    const list = allSessionIds().map(loadSession).filter(Boolean).sort(function (a, b) { return a.startEpoch - b.startEpoch; });
    if (!list.length) { toast(t('nothingToExport')); return; }
    download('friction_ALL_raw_' + stamp() + '.csv', rawCSV(list));
  }

  // =====================================================================
  // Wire up UI
  // =====================================================================
  function init() {
    fillStaticStrings();

    // Setup
    $('pidInput').addEventListener('input', renderPlanPreview);
    $('vibToggle').addEventListener('change', function () { settings.vib = $('vibToggle').checked; saveSettings(); renderVibStatus(); });
    VIB_INPUTS.forEach(function (f) {
      if (!$(f.id)) return;
      $(f.id).addEventListener('input', function () { readVibInputs(false); });
      $(f.id).addEventListener('change', function () { readVibInputs(true); });
    });
    $('btnTestBPrompt').addEventListener('click', function () { testVibration('B', 'prompt'); });
    $('btnTestCPrompt').addEventListener('click', function () { testVibration('C', 'prompt'); });
    if ($('demoNoticeToggle')) {
      $('demoNoticeToggle').addEventListener('change', function () { settings.demoNotice = $('demoNoticeToggle').checked; saveSettings(); renderDemoStatus(); });
      $('btnTestDemoPrompt').addEventListener('click', function () { testVibration('demo', 'prompt'); });
    }
    $('btnStart').addEventListener('click', function () { const pid = parsePid(); if (pid) startSession(pid); });
    if ($('btnDemo')) $('btnDemo').addEventListener('click', startDemo); // guard: an older cached index.html has no demo button
    $('btnResume').addEventListener('click', resumeSession);
    $('btnExportRaw').addEventListener('click', function () { exportSession('raw'); });
    $('btnExportSummary').addEventListener('click', function () { exportSession('summary'); });
    $('btnExportAll').addEventListener('click', exportAll);
    $('btnClear').addEventListener('click', function () {
      if (!window.confirm(t('clearConfirm'))) return;
      allSessionIds().forEach(function (id) { lsDel(LS_PREFIX + id); });
      lsDel(LS_ACTIVE);
      session = null;
      renderSetupData();
    });

    // Flow
    $('btnBeginBlock').addEventListener('click', beginBlock);
    $('btnFinishFeed').addEventListener('click', onFinishTap);
    $('btnResearcherContinue').addEventListener('click', researcherContinue);
    $('btnFormContinue').addEventListener('click', onFormContinue);
    $('formFrame').addEventListener('load', function () { if ($('formFrame').getAttribute('src') !== 'about:blank') formLoads++; });
    $('btnDebriefDone').addEventListener('click', endSession);
    $('btnEndExportRaw').addEventListener('click', function () { exportSession('raw'); });
    $('btnEndExportSummary').addEventListener('click', function () { exportSession('summary'); });
    $('btnBackToSetup').addEventListener('click', function () { session = null; renderSetup(); });


    // Source notice (B/C)
    $('btnPromptSource').addEventListener('click', function () { sourceOpened(activePostId, 'prompt'); });
    $('btnPromptShare').addEventListener('click', function () { shareComplete('prompt'); });
    $('btnPromptCancel').addEventListener('click', function () { shareCancel('prompt'); });

    // Escape closes the top-most overlay (keyboard users)
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('ov-prompt').hidden) shareCancel('prompt');
    });

    renderSetup();
  }

  init();
})();
