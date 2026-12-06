// Retro-afspiller: musikside til 7"-skærmen (800×480) med Nu spiller, Spotify, Radio, Søg og Kø.
// Bruger Music Assistant (music_assistant.*) og Music Assistant Queue Actions (mass_queue.*).
// Farverne følger det cover, der spiller. Ligger som inline-ressource (JavaScript-modul) i Home Assistant.
//
//   type: custom:retro-afspiller
//   entity: media_player.retroanlaeg
//   config_entry_id: <Music Assistant-integrationens entry id>
//   queue_entry_id: <Music Assistant Queue Actions-integrationens entry id>
//   favorite_entity: button.retroanlaeg_favorit            (valgfri: favorit-hjerte)
//   start_url: https://flightwall.example/start?kiosk=1    (valgfri: START-knap)
//   idle_minutes: 5            (valgfri: tilbage til start_url uden berøring og uden afspilning; kun med ?kiosk)
//   volume_step: 5             (valgfri)
//   stations: [{ name, uri, image }]          Mine stationer (kan ændres på skærmen; gemmes i browseren)
//   stations_dk: [...]                         Danske
//   stations_local: [...]                      Lokalt

const VERSION = '1.1.1';
const FALLBACK = { h: 205, s: 45 };
const STORE = 'retro-afspiller';
const KEYS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'å'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'æ', 'ø'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '⌫'],
];
const I = {
  prev: '<svg viewBox="0 0 24 24"><path d="M6 5v14M19 5 9 12l10 7z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15L19.5 12z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>',
  vol: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  now: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>',
  spotify: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.3-.4 7.4.8M8.6 15.5c2-.5 4-.3 5.6.6"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  queue: '<svg viewBox="0 0 24 24"><path d="M4 6h12M4 12h12M4 18h8M18 15v6l4-3z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
  radio: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="m7 8 9-5"/><circle cx="16" cy="14" r="2.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  heartOn: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M3 7h3.5c4 0 6 10 10 10H21M3 17h3.5c1.6 0 2.8-1.6 3.9-3.6M14 7.6c.8-.4 1.6-.6 2.5-.6H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/></svg>',
  similar: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
};

const esc = (s) => String(s ?? '');
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const isRadioId = (id) => /:\/\/radio\//.test(id || '');
const isConnectId = (id) => /^spotify_connect:\/\//.test(id || '');

class RetroAfspiller extends HTMLElement {
  setConfig(config) {
    if (!config?.entity?.startsWith('media_player.')) throw new Error('retro-afspiller: "entity" skal være en media_player');
    if (!config.config_entry_id) throw new Error('retro-afspiller: "config_entry_id" for Music Assistant mangler');
    this._config = { idle_minutes: 0, volume_step: 5, stations: [], stations_dk: [], stations_local: [], ...config };
    this._tab = this._tab || 'now';
    this._radioSet = this._radioSet || 'mine';
    this._detail = this._detail || [];
    this._build();
    this._startIdle();
  }

  getCardSize() {
    return 8;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const st = hass.states[this._config.entity];
    if (!st) return;
    this._st = st;
    const cid = st.attributes.media_content_id || '';
    if (cid !== this._cid) {
      this._cid = cid;
      this._fav = null;
      this._loadFavorite();
      if (this._tab === 'queue' && !this._detail.length) this._loadQueue();
    }
    this._renderNow();
    const pic = st.attributes.entity_picture_local || st.attributes.entity_picture || '';
    if (pic !== this._pic) {
      this._pic = pic;
      this._colorsFrom(pic);
    }
    if (first && this._tab !== 'now') this._showTab(this._tab);
  }

  connectedCallback() {
    this._startIdle();
    clearInterval(this._tick);
    this._tick = setInterval(() => this._renderProgress(), 1000);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    this._stopIdle();
  }

  // ---------- gem i browseren ----------
  _load(key, def) {
    try {
      const v = JSON.parse(localStorage.getItem(`${STORE}:${key}`));
      return v ?? def;
    } catch {
      return def;
    }
  }

  _save(key, v) {
    try {
      localStorage.setItem(`${STORE}:${key}`, JSON.stringify(v));
    } catch {}
  }

  _mine() {
    return this._load('stations', null) || this._config.stations || [];
  }

  // ---------- opbygning ----------
  _build() {
    if (this._root) return;
    this._root = this.attachShadow({ mode: 'open' });
    this._root.innerHTML = `
<style>
  :host { display: block; height: 100vh; height: 100dvh; }
  * { box-sizing: border-box; }
  .app { --bg: hsl(205 40% 11%); --panel: hsl(205 40% 17%); --line: hsl(205 40% 24%); --accent: hsl(205 70% 68%); --on-accent: hsl(205 60% 10%);
    --text: hsl(205 30% 95%); --muted: hsl(205 20% 72%);
    height: 100%; display: flex; flex-direction: column; background: var(--bg); color: var(--text); overflow: hidden; position: relative;
    font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif); user-select: none; -webkit-user-select: none; transition: background .6s ease; }
  button { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; justify-content: center; -webkit-tap-highlight-color: transparent; transition: transform .1s ease, background .6s ease, color .6s ease; }
  button:active { transform: scale(.94); }
  svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .hide { display: none !important; }
  .pane { flex: 1; min-height: 0; display: none; }
  .pane.on { display: flex; }
  /* Nu spiller */
  .now { gap: 22px; padding: 18px 20px 12px; align-items: stretch; }
  .cover { height: 100%; aspect-ratio: 1; flex: none; border-radius: 16px; background: var(--panel); background-size: cover; background-position: center; display: flex; align-items: center; justify-content: center; color: var(--line); touch-action: pan-y; transition: transform .2s ease; }
  .cover.radio { background-size: 70%; background-repeat: no-repeat; background-color: #f4f4f4; }
  .cover svg { width: 40%; height: 40%; stroke-width: 1.2; }
  .info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .who { font-size: 13px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .start { height: 38px; padding: 0 14px; gap: 8px; border-radius: 19px; background: var(--panel); font-size: 13px; font-weight: 700; letter-spacing: .1em; flex: none; }
  .start svg { width: 18px; height: 18px; }
  .title { margin-top: 14px; font-size: 26px; font-weight: 700; line-height: 1.25; white-space: nowrap; overflow: hidden; }
  .title span { display: inline-block; }
  .title.run span { animation: marquee var(--dur, 12s) linear infinite; }
  @keyframes marquee { 0%, 15% { transform: translateX(0); } 85%, 100% { transform: translateX(var(--dist)); } }
  .artist { margin-top: 4px; justify-content: flex-start; gap: 4px; font-size: 17px; color: var(--muted); min-width: 0; max-width: 100%; }
  .artist span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .artist svg { width: 16px; height: 16px; flex: none; }
  .live { display: flex; align-items: center; gap: 10px; margin-top: 4px; font-size: 16px; color: var(--muted); }
  .live b { display: flex; align-items: center; gap: 6px; height: 24px; padding: 0 10px; border-radius: 12px; background: #e5484d; color: #fff; font-size: 12px; letter-spacing: .1em; }
  .live b::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #fff; animation: blink 1.6s infinite; }
  .acts { display: flex; gap: 8px; margin-top: 12px; }
  .act { width: 44px; height: 38px; border-radius: 19px; background: var(--panel); color: var(--muted); }
  .act svg { width: 20px; height: 20px; }
  .act.on { color: var(--accent); }
  .act.one { position: relative; }
  .act.one::after { content: "1"; position: absolute; right: 7px; top: 4px; font-size: 10px; font-weight: 800; }
  .prog { margin-top: auto; }
  .bar { height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
  .fill { height: 100%; width: 0; background: var(--accent); border-radius: 3px; transition: background .6s ease; }
  .times { display: flex; justify-content: space-between; margin-top: 5px; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .ctrl { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 10px; }
  .ctrl .sm { width: 66px; height: 46px; border-radius: 23px; background: var(--panel); }
  .ctrl .pp { width: 96px; height: 56px; border-radius: 28px; background: var(--accent); color: var(--on-accent); }
  .ctrl .pp svg { width: 28px; height: 28px; }
  .radiomode .prog { visibility: hidden; }
  .vol { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
  .vol button { width: 60px; height: 40px; border-radius: 20px; }
  .vol .minus { background: var(--panel); color: var(--accent); }
  .vol .plus { background: var(--accent); color: var(--on-accent); }
  .vol .vbar { flex: 1; height: 6px; border-radius: 3px; background: var(--line); overflow: hidden; }
  .vol .vfill { height: 100%; width: 0; background: var(--text); transition: width .25s ease; }
  .vol .pct { min-width: 50px; text-align: right; font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .vol > svg { width: 20px; height: 20px; color: var(--muted); flex: none; }
  /* lister */
  .list { flex-direction: column; padding: 14px 18px 0; gap: 12px; }
  .chips { display: flex; gap: 8px; align-items: center; flex: none; }
  .chip { height: 40px; padding: 0 18px; border-radius: 20px; background: var(--panel); font-size: 15px; font-weight: 600; }
  .chip.on { background: var(--accent); color: var(--on-accent); }
  .chip.icon { width: 40px; padding: 0; margin-left: auto; }
  .chip.icon svg { width: 20px; height: 20px; }
  .scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding-bottom: 14px; scrollbar-width: none; }
  .scroll::-webkit-scrollbar, .hrow::-webkit-scrollbar { display: none; }
  .grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; }
  .grid.st { grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .hrow { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 56px) / 5); gap: 14px; overflow-x: auto; scrollbar-width: none; }
  .tile { display: flex; flex-direction: column; align-items: stretch; gap: 6px; text-align: left; position: relative; }
  .art { aspect-ratio: 1; border-radius: 10px; background: var(--panel); background-size: cover; background-position: center; display: flex; align-items: center; justify-content: center; color: var(--line); }
  .art.round { border-radius: 50%; }
  .art.logo { background-color: #f4f4f4; background-size: 78%; background-repeat: no-repeat; }
  .art svg { width: 40%; height: 40%; stroke-width: 1.4; }
  .tile.cur .art { box-shadow: 0 0 0 3px var(--accent); }
  .tile.cur .cap { color: var(--accent); }
  .tile.add .art { background: transparent; border: 2px dashed var(--line); color: var(--muted); }
  .cap { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sub { font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: -4px; }
  .sect { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); margin: 16px 0 8px; }
  .sect:first-child { margin-top: 0; }
  .msg { padding: 40px 10px; text-align: center; color: var(--muted); font-size: 15px; }
  .rows { display: flex; flex-direction: column; gap: 4px; }
  .rowi { display: flex; align-items: center; justify-content: flex-start; gap: 12px; padding: 6px; border-radius: 10px; text-align: left; }
  .rowi.cur { background: var(--panel); }
  .rowi .art { width: 46px; height: 46px; flex: none; border-radius: 6px; }
  .rowi .no { width: 26px; text-align: right; color: var(--muted); font-size: 13px; flex: none; font-variant-numeric: tabular-nums; }
  .rowi .t { min-width: 0; flex: 1; }
  .rowi .t div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rowi .t1 { font-size: 15px; font-weight: 600; }
  .rowi .t2 { font-size: 13px; color: var(--muted); }
  .rowi .d { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; flex: none; padding-right: 6px; }
  /* detalje */
  .dhead { display: flex; align-items: center; gap: 14px; flex: none; }
  .dhead .backb { width: 44px; height: 44px; border-radius: 22px; background: var(--panel); flex: none; }
  .dhead .art { width: 64px; height: 64px; flex: none; }
  .dhead .dt { min-width: 0; flex: 1; }
  .dhead .dt div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dhead .d1 { font-size: 20px; font-weight: 700; }
  .dhead .d2 { font-size: 13px; color: var(--muted); margin-top: 2px; }
  .dhead .btn { height: 42px; padding: 0 16px; gap: 6px; border-radius: 21px; background: var(--panel); font-size: 14px; font-weight: 700; flex: none; }
  .dhead .btn.pri { background: var(--accent); color: var(--on-accent); }
  .dhead .btn svg { width: 18px; height: 18px; }
  /* søg og tastatur */
  .field { flex: 1; height: 44px; border-radius: 22px; background: var(--panel); display: flex; align-items: center; justify-content: flex-start; gap: 10px; padding: 0 16px; font-size: 17px; }
  .field svg, .typed svg { width: 20px; height: 20px; color: var(--muted); flex: none; }
  .ph { color: var(--muted); font-weight: 400; }
  .caret { width: 2px; height: 22px; background: var(--accent); animation: blink 1s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  .kb { flex: none; display: none; flex-direction: column; gap: 6px; padding: 8px 0 10px; }
  .kb.on { display: flex; }
  .typed { height: 44px; border-radius: 22px; background: var(--panel); display: flex; align-items: center; gap: 10px; padding: 0 16px; font-size: 18px; font-weight: 600; margin-bottom: 2px; }
  .kbopen > .chips { display: none; }
  .kr { display: flex; gap: 6px; justify-content: center; }
  .k { flex: 1; max-width: 64px; height: 42px; border-radius: 8px; background: var(--panel); font-size: 19px; font-weight: 600; }
  .k.w { max-width: 120px; flex: 2; font-size: 15px; }
  .k.space { max-width: 360px; flex: 6; }
  .k.go { max-width: 150px; flex: 2.4; background: var(--accent); color: var(--on-accent); font-size: 16px; }
  /* faner */
  .tabs { flex: none; height: 62px; display: grid; grid-template-columns: repeat(5, 1fr); background: var(--panel); transition: background .6s ease; }
  .tab { flex-direction: column; gap: 3px; font-size: 12px; font-weight: 600; color: var(--muted); }
  .tab.on { color: var(--accent); }
  /* besked og bekræftelse */
  .toast { position: absolute; left: 50%; bottom: 78px; transform: translateX(-50%); background: var(--text); color: var(--bg); padding: 10px 18px; border-radius: 20px; font-size: 14px; font-weight: 600; opacity: 0; pointer-events: none; transition: opacity .25s ease; z-index: 5; }
  .toast.on { opacity: 1; }
  .confirm { position: absolute; inset: 0; background: rgba(0,0,0,.55); display: none; align-items: center; justify-content: center; z-index: 6; }
  .confirm.on { display: flex; }
  .confirm .box { background: var(--panel); border-radius: 16px; padding: 20px 22px; min-width: 340px; display: flex; flex-direction: column; gap: 16px; }
  .confirm .q { font-size: 17px; font-weight: 600; }
  .confirm .bs { display: flex; gap: 10px; justify-content: flex-end; }
  .confirm .bs button { height: 44px; padding: 0 20px; border-radius: 22px; background: var(--line); font-weight: 700; }
  .confirm .bs .yes { background: #e5484d; color: #fff; }
</style>
<div class="app">
  <section class="pane now on" data-p="now">
    <div class="cover" id="cover">${I.note}</div>
    <div class="info">
      <div class="top"><span class="who" id="who"></span><button class="start" id="start">${I.grid}START</button></div>
      <div class="title" id="title"><span>Intet spiller</span></div>
      <button class="artist" id="artist"><span id="artistText"></span>${I.chev}</button>
      <div class="live hide" id="live"><b>LIVE</b><span id="station"></span></div>
      <div class="acts" id="acts">
        <button class="act" id="fav" aria-label="Favorit">${I.heart}</button>
        <button class="act" id="similar" aria-label="Start radio fra nummeret">${I.similar}</button>
        <button class="act" id="shuffle" aria-label="Bland">${I.shuffle}</button>
        <button class="act" id="repeat" aria-label="Gentag">${I.repeat}</button>
      </div>
      <div class="prog"><div class="bar"><div class="fill" id="fill"></div></div><div class="times"><span id="pos">0:00</span><span id="dur">0:00</span></div></div>
      <div class="ctrl">
        <button class="sm" id="prev" aria-label="Forrige">${I.prev}</button>
        <button class="pp" id="pp" aria-label="Afspil/pause">${I.play}</button>
        <button class="sm" id="next" aria-label="Næste">${I.next}</button>
      </div>
      <div class="vol">
        <button class="minus" id="vdown" aria-label="Skru ned">${I.minus}</button>
        ${I.vol}<div class="vbar"><div class="vfill" id="vfill"></div></div><span class="pct" id="vpct">–</span>
        <button class="plus" id="vup" aria-label="Skru op">${I.plus}</button>
      </div>
    </div>
  </section>
  <section class="pane list" data-p="lib"><div class="scroll" id="libList"></div></section>
  <section class="pane list" data-p="radio" id="radioPane">
    <div class="chips">
      <button class="chip" data-rs="mine">Mine stationer</button><button class="chip" data-rs="dk">Danske</button><button class="chip" data-rs="local">Lokalt</button>
      <button class="chip icon" id="radioSearchBtn" aria-label="Søg radio">${I.search}</button>
    </div>
    <div class="scroll" id="radioList"></div>
  </section>
  <section class="pane list" data-p="search" id="searchPane">
    <div class="chips"><button class="field" id="field">${I.search}<span id="ftext"></span></button></div>
    <div class="scroll" id="results"></div>
  </section>
  <section class="pane list" data-p="queue"><div class="scroll" id="queueList"></div></section>
  <section class="pane list" data-p="detail"><div class="dhead" id="dhead"></div><div class="scroll" id="dlist"></div></section>
  <nav class="tabs">
    <button class="tab on" data-t="now">${I.now}Nu spiller</button>
    <button class="tab" data-t="lib">${I.spotify}Spotify</button>
    <button class="tab" data-t="radio">${I.radio}Radio</button>
    <button class="tab" data-t="search">${I.search}Søg</button>
    <button class="tab" data-t="queue">${I.queue}Kø</button>
  </nav>
  <div class="toast" id="toast"></div>
  <div class="confirm" id="confirm"><div class="box"><div class="q" id="cq"></div><div class="bs"><button id="cno">Annuller</button><button class="yes" id="cyes">Fjern</button></div></div></div>
</div>`;
    const $ = (id) => this._root.getElementById(id);
    this._$ = $;
    this._app = this._root.querySelector('.app');
    $('start').addEventListener('click', () => this._goStart());
    $('prev').addEventListener('click', () => this._skip(-1));
    $('next').addEventListener('click', () => this._skip(1));
    $('pp').addEventListener('click', () => (this._radio ? this._svc('media_player', this._st?.state === 'playing' ? 'media_stop' : 'media_play') : this._svc('media_player', 'media_play_pause')));
    $('vdown').addEventListener('click', () => this._volume(-1));
    $('vup').addEventListener('click', () => this._volume(1));
    $('fav').addEventListener('click', () => this._toggleFavorite());
    $('similar').addEventListener('click', () => this._startSimilar());
    $('shuffle').addEventListener('click', () => this._svc('media_player', 'shuffle_set', { shuffle: !this._st?.attributes.shuffle }));
    $('repeat').addEventListener('click', () => {
      const next = { off: 'all', all: 'one', one: 'off' }[this._st?.attributes.repeat || 'off'] || 'off';
      this._svc('media_player', 'repeat_set', { repeat: next });
    });
    $('artist').addEventListener('click', () => this._openArtistByName(this._st?.attributes.media_artist));
    this._swipe($('cover'));
    this._root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => this._showTab(b.dataset.t)));
    this._root.querySelectorAll('[data-rs]').forEach((b) => b.addEventListener('click', () => { this._radioKb?.open(false); this._radioSet = b.dataset.rs; this._loadRadio(); }));
    $('radioSearchBtn').addEventListener('click', () => this._radioSearch(false));
    $('cno').addEventListener('click', () => $('confirm').classList.remove('on'));
    $('cyes').addEventListener('click', () => { $('confirm').classList.remove('on'); this._confirmYes?.(); });

    this._search = this._keyboard($('searchPane'), $('ftext'), {
      placeholder: 'Kunstner, album, nummer eller playliste',
      onSearch: (q) => this._runSearch(q),
    });
    $('field').addEventListener('click', () => this._search.open(true));
    this._search.render();
  }

  // ---------- skærmtastatur ----------
  _keyboard(pane, fieldText, { placeholder, onSearch }) {
    const kb = document.createElement('div');
    kb.className = 'kb';
    const rows = KEYS.map((r) => r.map((k) => `<button class="k${k === '⌫' ? ' w' : ''}" data-k="${k}">${k}</button>`).join(''));
    rows.push('<button class="k w" data-k="close">Luk</button><button class="k space" data-k=" ">mellemrum</button><button class="k go" data-k="go">Søg</button>');
    kb.innerHTML = `<div class="typed">${I.search}<span class="tt"></span></div>` + rows.map((r) => `<div class="kr">${r}</div>`).join('');
    pane.append(kb);
    const typed = kb.querySelector('.tt');
    const ctl = { query: '', on: false, placeholder, timer: null };
    const render = () => {
      for (const t of [fieldText, typed]) {
        if (!t) continue;
        t.replaceChildren();
        if (ctl.query) t.append(ctl.query);
        else { const s = document.createElement('span'); s.className = 'ph'; s.textContent = ctl.placeholder; t.append(s); }
        if (ctl.on && t === typed) { const c = document.createElement('span'); c.className = 'caret'; t.append(c); }
      }
    };
    ctl.render = render;
    ctl.open = (on) => {
      ctl.on = on;
      kb.classList.toggle('on', on);
      pane.classList.toggle('kbopen', on);
      render();
    };
    ctl.reset = (ph) => { ctl.query = ''; if (ph) ctl.placeholder = ph; render(); };
    kb.addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]')?.dataset.k;
      if (!k) return;
      if (k === '⌫') ctl.query = ctl.query.slice(0, -1);
      else if (k === 'close') return ctl.open(false);
      else if (k === 'go') { ctl.open(false); clearTimeout(ctl.timer); return onSearch(ctl.query.trim(), true); }
      else if (ctl.query.length < 60) ctl.query += k;
      render();
      clearTimeout(ctl.timer);
      if (ctl.query.trim().length >= 3) ctl.timer = setTimeout(() => onSearch(ctl.query.trim(), false), 900);
    });
    return ctl;
  }

  _toast(text) {
    const t = this._$('toast');
    t.textContent = text;
    t.classList.add('on');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => t.classList.remove('on'), 1800);
  }

  _confirm(q, yes) {
    this._$('cq').textContent = q;
    this._confirmYes = yes;
    this._$('confirm').classList.add('on');
  }

  // ---------- faner og detaljer ----------
  _showTab(t) {
    this._tab = t;
    this._detail = [];
    this._root.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    this._root.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.dataset.p === t));
    if (t === 'lib') this._loadLib();
    if (t === 'radio') { this._radioKb?.open(false); this._loadRadio(); }
    if (t === 'queue') this._loadQueue();
    if (t === 'search') this._search.open(!this._lastResults);
    if (t === 'now') this._fitTitle();
  }

  _openDetail(d) {
    this._detail.push(d);
    this._root.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.dataset.p === 'detail'));
    this._renderDetail();
  }

  _closeDetail() {
    this._detail.pop();
    if (this._detail.length) return this._renderDetail();
    this._root.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.dataset.p === this._tab));
  }

  // ---------- Nu spiller ----------
  _stationFor() {
    const uri = this._load('playingStation', null);
    const all = [...this._mine(), ...this._config.stations_dk, ...this._config.stations_local];
    const id = this._st?.attributes.media_content_id || '';
    return all.find((s) => s.uri === id) || all.find((s) => s.uri === uri) || null;
  }

  _renderNow() {
    const $ = this._$, a = this._st.attributes;
    const playing = this._st.state === 'playing';
    const radio = isRadioId(a.media_content_id) || (!a.media_duration && !!this._load('playingStation', null) && ['playing', 'buffering'].includes(this._st.state));
    this._radio = radio;
    const station = radio ? this._stationFor() : null;
    $('who').textContent = a.friendly_name || '';
    const title = a.media_title || (this._st.state === 'unavailable' ? 'Afspilleren er ikke tilgængelig' : radio && station ? station.name : 'Intet spiller');
    const ts = $('title').firstElementChild;
    if (ts.textContent !== title) { ts.textContent = title; this._fitTitle(); }
    this._root.querySelector('.now').classList.toggle('radiomode', radio);
    $('live').classList.toggle('hide', !radio);
    $('station').textContent = station?.name || a.media_album_name || '';
    $('artist').classList.toggle('hide', radio || !a.media_artist);
    $('artistText').textContent = [a.media_artist, a.media_album_name].filter(Boolean).join(' · ');
    $('acts').classList.toggle('hide', radio);
    $('pp').innerHTML = radio ? (playing ? I.stop : I.play) : playing ? I.pause : I.play;
    $('shuffle').classList.toggle('on', !!a.shuffle);
    $('repeat').classList.toggle('on', !!a.repeat && a.repeat !== 'off');
    $('repeat').classList.toggle('one', a.repeat === 'one');
    $('fav').innerHTML = this._fav ? I.heartOn : I.heart;
    $('fav').classList.toggle('on', !!this._fav);
    $('fav').classList.toggle('hide', !this._config.favorite_entity);
    const pic = a.entity_picture_local || a.entity_picture;
    const cover = $('cover');
    const img = pic || (radio && station?.image) || '';
    cover.classList.toggle('radio', radio && !pic);
    if (img) { cover.style.backgroundImage = `url("${img}")`; cover.innerHTML = ''; }
    else { cover.style.backgroundImage = ''; cover.innerHTML = radio ? I.radio : I.note; }
    const vol = typeof a.volume_level === 'number' ? a.volume_level : null;
    if (this._pending != null && (vol === null || Math.abs(vol - this._pending) < 0.005 || Date.now() - this._pendingAt > 3000)) this._pending = null;
    this._showVol(this._pending ?? vol);
    this._renderProgress();
  }

  // Lange titler ruller frem og tilbage
  _fitTitle() {
    requestAnimationFrame(() => {
      const box = this._$('title');
      const span = box.firstElementChild;
      box.classList.remove('run');
      const over = span.scrollWidth - box.clientWidth;
      if (over > 4 && box.clientWidth > 0) {
        box.style.setProperty('--dist', `-${over + 16}px`);
        box.style.setProperty('--dur', `${Math.max(8, over / 25)}s`);
        box.classList.add('run');
      }
    });
  }

  _renderProgress() {
    if (!this._st) return;
    const a = this._st.attributes;
    const dur = a.media_duration || 0;
    let pos = a.media_position || 0;
    if (this._st.state === 'playing' && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
    pos = Math.max(0, Math.min(dur || pos, pos));
    this._$('pos').textContent = fmt(pos);
    this._$('dur').textContent = dur ? fmt(dur) : '';
    this._$('fill').style.width = dur ? `${(pos / dur) * 100}%` : '0';
  }

  _showVol(vol) {
    this._vol = vol;
    const pct = vol === null ? null : Math.round(vol * 100);
    this._$('vpct').textContent = pct === null ? '–' : `${pct} %`;
    this._$('vfill').style.width = `${pct ?? 0}%`;
  }

  _volume(dir) {
    if (this._vol == null) return;
    const step = (Number(this._config.volume_step) || 5) / 100;
    const next = Math.min(1, Math.max(0, Math.round((this._vol + dir * step) * 100) / 100));
    this._pending = next;
    this._pendingAt = Date.now();
    this._showVol(next);
    this._svc('media_player', 'volume_set', { volume_level: next });
  }

  _skip(dir) {
    if (this._radio) return this._stepStation(dir);
    this._svc('media_player', dir > 0 ? 'media_next_track' : 'media_previous_track');
  }

  _swipe(el) {
    let x0 = null;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    el.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) < 60) return;
      el.style.transform = `translateX(${dx > 0 ? 24 : -24}px)`;
      setTimeout(() => { el.style.transform = ''; }, 180);
      this._skip(dx < 0 ? 1 : -1);
    });
    el.addEventListener('pointercancel', () => { x0 = null; });
  }

  // ---------- favorit og lignende ----------
  async _loadFavorite() {
    if (!this._hass || !this._config.queue_entry_id || isRadioId(this._cid) || isConnectId(this._cid)) return;
    try {
      const r = await this._ask('mass_queue', 'get_queue_items', { entity: this._config.entity, limit_before: 0, limit_after: 0 });
      const cur = r?.[this._config.entity]?.[0];
      if (cur && cur.media_content_id === this._cid) { this._fav = !!cur.favorite; this._renderNow(); }
    } catch {}
  }

  _toggleFavorite() {
    if (this._fav) {
      this._hass.callService('mass_queue', 'unfavorite_current_item', { entity: this._config.entity });
      this._fav = false;
      this._toast('Fjernet fra favoritter');
    } else {
      this._hass.callService('button', 'press', { entity_id: this._config.favorite_entity });
      this._fav = true;
      this._toast('Gemt i favoritter');
    }
    this._renderNow();
  }

  _startSimilar() {
    const id = this._st?.attributes.media_content_id;
    if (!id) return;
    this._hass.callService('music_assistant', 'play_media', { entity_id: this._config.entity, media_id: id, media_type: 'track', enqueue: 'replace_next', radio_mode: true });
    this._toast('Køen fyldes med lignende musik');
  }

  // ---------- Music Assistant ----------
  _svc(domain, service, data = {}) {
    return this._hass.callService(domain, service, { entity_id: this._config.entity, ...data });
  }

  async _ask(domain, service, data) {
    const r = await this._hass.callWS({ type: 'call_service', domain, service, service_data: data, return_response: true });
    return r?.response;
  }

  _play(item) {
    if (item.media_type === 'radio') return this._playStation(item);
    this._hass.callService('music_assistant', 'play_media', { entity_id: this._config.entity, media_id: item.uri, media_type: item.media_type, enqueue: 'replace' });
    this._save('playingStation', null);
    this._showTab('now');
  }

  // Afspil fra det valgte nummer og frem
  _playTracks(tracks, from) {
    const uris = tracks.slice(from, from + 250).map((t) => t.media_content_id || t.uri).filter(Boolean);
    if (!uris.length) return;
    this._hass.callService('music_assistant', 'play_media', { entity_id: this._config.entity, media_id: uris, media_type: 'track', enqueue: 'replace' });
    this._save('playingStation', null);
    this._showTab('now');
  }

  async _playCollection(item, shuffle) {
    try { await this._svc('media_player', 'shuffle_set', { shuffle: !!shuffle }); } catch {}
    this._hass.callService('music_assistant', 'play_media', { entity_id: this._config.entity, media_id: item.uri, media_type: item.media_type, enqueue: 'replace' });
    this._save('playingStation', null);
    this._showTab('now');
  }

  // http-billeder fra Music Assistant kan ikke vises på en https-side; så bruges et ikon
  _img(url) {
    if (!url || typeof url !== 'string') return '';
    if (location.protocol === 'https:' && url.startsWith('http:')) return '';
    return url;
  }

  _art(cls, url, icon) {
    const art = document.createElement('div');
    art.className = cls;
    const img = this._img(url);
    if (img) art.style.backgroundImage = `url("${img}")`;
    else art.innerHTML = icon || I.note;
    return art;
  }

  _tile(item, { sub, onClick, cur } = {}) {
    const b = document.createElement('button');
    b.className = 'tile' + (cur ? ' cur' : '');
    const radio = item.media_type === 'radio';
    b.append(this._art('art' + (item.media_type === 'artist' ? ' round' : '') + (radio ? ' logo' : ''), item.image, radio ? I.radio : I.note));
    const cap = document.createElement('div');
    cap.className = 'cap';
    cap.textContent = esc(item.name);
    b.append(cap);
    if (sub) { const s = document.createElement('div'); s.className = 'sub'; s.textContent = sub; b.append(s); }
    b.addEventListener('click', () => (onClick ? onClick(item) : this._open(item)));
    return b;
  }

  // Playlister, album og kunstnere åbnes; numre og radio spilles
  _open(item) {
    if (item.media_type === 'playlist' || item.media_type === 'album') return this._openDetail({ kind: 'collection', item });
    if (item.media_type === 'artist') return this._openDetail({ kind: 'artist', item });
    this._play(item);
  }

  _msg(el, text) {
    const d = document.createElement('div');
    d.className = 'msg';
    d.textContent = text;
    el.replaceChildren(d);
  }

  _grid(items, opts, cls = 'grid') {
    const g = document.createElement('div');
    g.className = cls;
    items.forEach((i) => g.append(this._tile(i, typeof opts === 'function' ? opts(i) : opts)));
    return g;
  }

  _sect(title) {
    const h = document.createElement('div');
    h.className = 'sect';
    h.textContent = title;
    return h;
  }

  _hideAuto(i) {
    return !(i.uri || '').startsWith('library://playlist/') || !/^(All favorited tracks|\d+ Random)/.test(i.name);
  }

  // ---------- Spotify ----------
  async _loadLib() {
    const el = this._$('libList');
    if (!el.childNodes.length) this._msg(el, 'Henter …');
    try {
      const ce = this._config.config_entry_id;
      const [recent, all] = await Promise.all([
        this._ask('music_assistant', 'get_library', { config_entry_id: ce, media_type: 'playlist', limit: 12, order_by: 'last_played_desc' }),
        this._ask('music_assistant', 'get_library', { config_entry_id: ce, media_type: 'playlist', limit: 300, order_by: 'name' }),
      ]);
      const rec = (recent?.items || []).filter((i) => this._hideAuto(i)).slice(0, 10);
      const items = (all?.items || []).filter((i) => this._hideAuto(i));
      if (!items.length) return this._msg(el, 'Ingen playlister fundet.');
      const frag = document.createDocumentFragment();
      if (rec.length) frag.append(this._sect('Senest spillet'), this._grid(rec, {}, 'hrow'));
      frag.append(this._sect('Playlister'), this._grid(items, {}));
      el.replaceChildren(frag);
    } catch (e) {
      this._msg(el, 'Kunne ikke hente fra Music Assistant: ' + (e.message || e.code || e));
    }
  }

  // ---------- detaljevisning ----------
  async _renderDetail() {
    const d = this._detail[this._detail.length - 1];
    const head = this._$('dhead');
    const list = this._$('dlist');
    const item = d.item;
    head.replaceChildren();
    const back = document.createElement('button');
    back.className = 'backb';
    back.innerHTML = I.back;
    back.setAttribute('aria-label', 'Tilbage');
    back.addEventListener('click', () => this._closeDetail());
    const dt = document.createElement('div');
    dt.className = 'dt';
    const d1 = document.createElement('div');
    d1.className = 'd1';
    d1.textContent = esc(item.name);
    const d2 = document.createElement('div');
    d2.className = 'd2';
    d2.textContent = { playlist: 'Playliste', album: 'Album', artist: 'Kunstner' }[item.media_type] || '';
    dt.append(d1, d2);
    head.append(back, this._art('art' + (item.media_type === 'artist' ? ' round' : ''), item.image), dt);
    const btn = (label, icon, pri, fn) => {
      const b = document.createElement('button');
      b.className = 'btn' + (pri ? ' pri' : '');
      b.innerHTML = icon + label;
      b.addEventListener('click', fn);
      head.append(b);
    };
    list.scrollTop = 0;
    this._msg(list, 'Henter …');
    try {
      if (d.kind === 'collection') {
        btn('Bland', I.shuffle, false, () => this._playCollection(item, true));
        btn('Spil alle', I.play, true, () => this._playCollection(item, false));
        const svc = item.media_type === 'album' ? 'get_album_tracks' : 'get_playlist_tracks';
        const r = await this._ask('mass_queue', svc, { config_entry_id: this._config.queue_entry_id, uri: item.uri });
        if (this._detail[this._detail.length - 1] !== d) return;
        const tracks = r?.tracks || [];
        d2.textContent += ` · ${tracks.length} numre`;
        if (!tracks.length) return this._msg(list, 'Ingen numre fundet.');
        list.replaceChildren(this._trackRows(tracks, item.media_type === 'album'));
      } else {
        btn('Spil', I.play, true, () => this._play(item));
        const ce = this._config.config_entry_id;
        const [tr, alb] = await Promise.all([
          this._ask('mass_queue', 'get_artist_tracks', { config_entry_id: this._config.queue_entry_id, uri: item.uri, page: 0 }).catch(() => null),
          this._ask('music_assistant', 'search', { config_entry_id: ce, name: item.name, media_type: ['album'], limit: 25 }).catch(() => null),
        ]);
        if (this._detail[this._detail.length - 1] !== d) return;
        const tracks = (tr?.tracks || []).slice(0, 10);
        const albums = (alb?.albums || []).filter((a) => (a.artists || []).some((x) => x.uri === item.uri || x.name === item.name));
        const frag = document.createDocumentFragment();
        if (tracks.length) frag.append(this._sect('Populære numre'), this._trackRows(tracks, false));
        if (albums.length) frag.append(this._sect('Album'), this._grid(albums, {}));
        if (!frag.childNodes.length) return this._msg(list, 'Intet fundet for kunstneren.');
        list.replaceChildren(frag);
      }
    } catch (e) {
      this._msg(list, 'Kunne ikke hente: ' + (e.message || e.code || e));
    }
  }

  _trackRows(tracks, numbered) {
    const rows = document.createElement('div');
    rows.className = 'rows';
    tracks.forEach((t, n) => {
      const b = document.createElement('button');
      b.className = 'rowi' + (t.media_content_id && t.media_content_id === this._cid ? ' cur' : '');
      if (numbered) { const no = document.createElement('div'); no.className = 'no'; no.textContent = n + 1; b.append(no); }
      else b.append(this._art('art', t.media_image));
      const tx = document.createElement('div');
      tx.className = 't';
      const t1 = document.createElement('div');
      t1.className = 't1';
      t1.textContent = esc(t.media_title);
      const t2 = document.createElement('div');
      t2.className = 't2';
      t2.textContent = esc(t.media_artist);
      tx.append(t1, t2);
      const du = document.createElement('div');
      du.className = 'd';
      du.textContent = t.duration ? fmt(t.duration) : '';
      b.append(tx, du);
      b.addEventListener('click', () => this._playTracks(tracks, n));
      rows.append(b);
    });
    return rows;
  }

  async _openArtistByName(name) {
    const first = (name || '').split(/,| & | feat\. /i)[0].trim();
    if (!first) return;
    try {
      const r = await this._ask('music_assistant', 'search', { config_entry_id: this._config.config_entry_id, name: first, media_type: ['artist'], limit: 5 });
      const list = r?.artists || [];
      const hit = list.find((a) => a.name.toLowerCase() === first.toLowerCase()) || list[0];
      if (!hit) return this._toast('Kunstneren blev ikke fundet');
      this._openDetail({ kind: 'artist', item: hit });
    } catch {
      this._toast('Kunstneren blev ikke fundet');
    }
  }

  // ---------- radio ----------
  _playStation(st) {
    this._hass.callService('music_assistant', 'play_media', { entity_id: this._config.entity, media_id: st.uri, media_type: 'radio', enqueue: 'replace' });
    this._save('playingStation', st.uri);
    this._showTab('now');
  }

  _stepStation(dir) {
    const list = this._mine();
    if (!list.length) return;
    const cur = this._load('playingStation', null);
    let i = list.findIndex((s) => s.uri === cur);
    i = i < 0 ? 0 : (i + dir + list.length) % list.length;
    this._playStation(list[i]);
  }

  _loadRadio() {
    this._root.querySelectorAll('[data-rs]').forEach((b) => b.classList.toggle('on', b.dataset.rs === this._radioSet));
    const el = this._$('radioList');
    const cur = this._load('playingStation', null);
    const playing = this._st?.state === 'playing' && this._radio;
    const tileOpts = (s) => ({ cur: playing && s.uri === cur, onClick: (x) => this._playStation(x) });
    if (this._radioSet === 'mine') {
      const g = document.createElement('div');
      g.className = 'grid st';
      this._mine().forEach((s) => {
        const t = this._tile({ ...s, media_type: 'radio' }, tileOpts(s));
        this._longPress(t, () => this._confirm(`Fjern ${s.name} fra Mine stationer?`, () => {
          this._save('stations', this._mine().filter((x) => x.uri !== s.uri));
          this._loadRadio();
        }));
        g.append(t);
      });
      const add = document.createElement('button');
      add.className = 'tile add';
      const art = document.createElement('div');
      art.className = 'art';
      art.innerHTML = I.plus;
      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.textContent = 'Tilføj';
      add.append(art, cap);
      add.addEventListener('click', () => this._radioSearch(true));
      g.append(add);
      el.replaceChildren(g);
      return;
    }
    const list = this._radioSet === 'dk' ? this._config.stations_dk : this._config.stations_local;
    if (!list.length) return this._msg(el, 'Ingen stationer i denne liste.');
    el.replaceChildren(this._grid(list.map((s) => ({ ...s, media_type: 'radio' })), tileOpts, 'grid st'));
  }

  // Hold fingeren på en station i 0,7 sek. for at fjerne den
  _longPress(el, fn) {
    let t = null;
    let fired = false;
    el.addEventListener('pointerdown', () => { fired = false; t = setTimeout(() => { fired = true; fn(); }, 700); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, () => clearTimeout(t));
    el.addEventListener('click', (e) => { if (fired) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  // Radiosøgning: add=true lægger stationen i Mine stationer, ellers spilles den
  _radioSearch(add) {
    const pane = this._$('radioPane');
    const el = this._$('radioList');
    this._radioAdd = add;
    if (!this._radioKb) this._radioKb = this._keyboard(pane, null, { placeholder: '', onSearch: (q) => this._runRadioSearch(q) });
    this._radioKb.reset(add ? 'Find en station at tilføje' : 'Søg efter en radiostation');
    this._msg(el, add ? 'Skriv navnet på stationen, du vil tilføje.' : 'Skriv navnet på en station.');
    this._radioKb.open(true);
  }

  async _runRadioSearch(q) {
    const el = this._$('radioList');
    if (q.length < 2) return;
    this._msg(el, 'Søger …');
    try {
      const r = await this._ask('music_assistant', 'search', { config_entry_id: this._config.config_entry_id, name: q, media_type: ['radio'], limit: 24 });
      const list = (r?.radio || []).map((s) => ({ name: s.name, uri: s.uri, image: this._img(s.image) || '', media_type: 'radio' }));
      if (!list.length) return this._msg(el, `Ingen stationer fundet for "${q}".`);
      const frag = document.createDocumentFragment();
      frag.append(this._sect(this._radioAdd ? 'Tryk for at tilføje' : 'Tryk for at spille'));
      frag.append(this._grid(list, { onClick: (s) => {
        this._radioKb.open(false);
        if (!this._radioAdd) return this._playStation(s);
        const mine = this._mine();
        if (!mine.some((x) => x.uri === s.uri)) this._save('stations', [...mine, { name: s.name, uri: s.uri, image: s.image }]);
        this._toast(`${s.name} er tilføjet`);
        this._radioSet = 'mine';
        this._loadRadio();
      } }, 'grid st'));
      el.replaceChildren(frag);
    } catch (e) {
      this._msg(el, 'Søgningen fejlede: ' + (e.message || e.code || e));
    }
  }

  // ---------- søg ----------
  async _runSearch(q) {
    const el = this._$('results');
    if (q.length < 2) return;
    if (q === this._lastQuery && this._lastResults) return;
    this._lastQuery = q;
    this._msg(el, 'Søger …');
    try {
      const r = await this._ask('music_assistant', 'search', { config_entry_id: this._config.config_entry_id, name: q, limit: 10, media_type: ['artist', 'album', 'track', 'playlist', 'radio'] });
      if (q !== this._search.query.trim()) return;
      this._lastResults = r;
      const frag = document.createDocumentFragment();
      const artistsOf = (i) => (i.artists || []).map((a) => a.name).join(', ');
      const section = (title, items, sub) => {
        if (!items?.length) return;
        frag.append(this._sect(title), this._grid(items.slice(0, 10), (i) => ({ sub: sub?.(i) })));
      };
      section('Kunstnere', r?.artists);
      section('Numre', r?.tracks, artistsOf);
      section('Album', r?.albums, artistsOf);
      section('Playlister', r?.playlists);
      section('Radio', r?.radio);
      if (!frag.childNodes.length) return this._msg(el, `Intet fundet for "${q}".`);
      el.replaceChildren(frag);
      el.scrollTop = 0;
    } catch (e) {
      this._lastResults = null;
      this._msg(el, 'Søgningen fejlede: ' + (e.message || e.code || e));
    }
  }

  // ---------- kø ----------
  async _loadQueue() {
    const el = this._$('queueList');
    if (isConnectId(this._cid)) return this._msg(el, 'Der spilles via Spotify Connect. Køen styres fra Spotify-appen.');
    if (!el.childNodes.length) this._msg(el, 'Henter køen …');
    try {
      const r = await this._ask('mass_queue', 'get_queue_items', { entity: this._config.entity, limit_before: 0, limit_after: 60 });
      const items = r?.[this._config.entity] || [];
      if (!items.length) return this._msg(el, 'Køen er tom.');
      const list = document.createElement('div');
      list.className = 'rows';
      items.forEach((it, n) => {
        const b = document.createElement('button');
        b.className = 'rowi' + (n === 0 ? ' cur' : '');
        b.append(this._art('art', it.media_image));
        const t = document.createElement('div');
        t.className = 't';
        const t1 = document.createElement('div');
        t1.className = 't1';
        t1.textContent = esc(it.media_title);
        const t2 = document.createElement('div');
        t2.className = 't2';
        t2.textContent = [n === 0 ? 'Spiller nu' : '', it.media_artist].filter(Boolean).join(' · ');
        t.append(t1, t2);
        b.append(t);
        if (n > 0) b.addEventListener('click', () => { this._hass.callService('mass_queue', 'play_queue_item', { entity: this._config.entity, queue_item_id: it.queue_item_id }); this._showTab('now'); });
        list.append(b);
      });
      el.replaceChildren(list);
    } catch (e) {
      this._msg(el, 'Kunne ikke hente køen. Er Music Assistant Queue Actions sat op?');
    }
  }

  // ---------- START og tilbage uden berøring ----------
  _goStart() {
    if (this._config.start_url) location.href = this._config.start_url;
  }

  _startIdle() {
    this._stopIdle();
    if (this._$) this._$('start').style.display = this._config?.start_url ? '' : 'none';
    const minutes = Number(this._config?.idle_minutes) || 0;
    if (!minutes || !this._config.start_url || !this.isConnected || !new URLSearchParams(location.search).has('kiosk')) return;
    this._last = Date.now();
    this._touch = () => { this._last = Date.now(); };
    for (const ev of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(ev, this._touch, { passive: true, capture: true });
    // Mens der spilles, bliver siden stående; nedtællingen starter først, når musikken stopper
    this._idle = setInterval(() => {
      if (this._st?.state === 'playing') this._last = Date.now();
      else if (Date.now() - this._last > minutes * 60000) this._goStart();
    }, 15000);
  }

  _stopIdle() {
    clearInterval(this._idle);
    if (this._touch) for (const ev of ['pointerdown', 'keydown', 'wheel']) window.removeEventListener(ev, this._touch, { capture: true });
    this._touch = null;
  }

  // ---------- farver fra coveret ----------
  _colorsFrom(url) {
    if (!url) return this._apply(FALLBACK);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 32;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, 32, 32);
        const d = ctx.getImageData(0, 0, 32, 32).data;
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < d.length; i += 4) {
          const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2]);
          const wt = (max - min) / 255 + 0.05;
          r += d[i] * wt; g += d[i + 1] * wt; b += d[i + 2] * wt; w += wt;
        }
        this._apply(this._hsl(r / w, g / w, b / w));
      } catch {
        this._apply(FALLBACK);
      }
    };
    img.onerror = () => this._apply(FALLBACK);
    img.src = url;
  }

  _hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const dd = max - min;
      s = l > 0.5 ? dd / (2 - max - min) : dd / (max + min);
      h = max === r ? (g - b) / dd + (g < b ? 6 : 0) : max === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
      h *= 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100) };
  }

  _apply({ h, s }) {
    const sat = Math.max(20, Math.min(70, s));
    const set = (k, v) => this._app.style.setProperty(k, v);
    set('--bg', `hsl(${h} ${sat}% 10%)`);
    set('--panel', `hsl(${h} ${sat}% 17%)`);
    set('--line', `hsl(${h} ${sat}% 25%)`);
    set('--accent', `hsl(${h} ${Math.min(90, sat + 20)}% 68%)`);
    set('--on-accent', `hsl(${h} ${sat}% 10%)`);
    set('--text', `hsl(${h} 30% 95%)`);
    set('--muted', `hsl(${h} 18% 72%)`);
  }
}

if (!customElements.get('retro-afspiller')) {
  customElements.define('retro-afspiller', RetroAfspiller);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'retro-afspiller', name: 'Retro-afspiller', description: 'Musikside til 7"-skærm: Nu spiller, Spotify, Radio, Søg og Kø' });
  console.info(`retro-afspiller ${VERSION}`);
}
