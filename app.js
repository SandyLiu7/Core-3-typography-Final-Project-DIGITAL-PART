'use strict';

const APP = document.getElementById('app');
const SAVE_KEY = 'spirithief-story-prototype-v3';
const $ = (selector, root) => (root || document).querySelector(selector);
const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);
const ASSET_VERSION = '20261211-notebook-whole-art-2';
const asset = key => 'assets/' + (ASSETS[key] || key || '') + '?v=' + ASSET_VERSION;
const blankState = () => ({
  lang: 'zh',
  stage: 'package',
  location: 'bedroom',
  view: 'outside',
  packageOpen: false,
  introIndex: -1,
  introHistory: [],
  notebookPage: 0,
  notebookNavReady: false,
  pageTurning: '',
  memoryReveal: { memoryId: '', index: 0, done: false },
  premapIndex: -1,
  premapHistory: [],
  modal: '',
  bagOwner: 'mydei',
  bagMode: false,
  selectedItems: [],
  sceneDialogue: null,
  sceneNote: '',
  blobPosition: [50, 50],
  inspectObjects: [],
  resumeInspectObjects: [],
  inspectCompanions: [],
  bagReturn: false,
  travelTarget: '',
  pickedUp: [],
  itemActions: [],
  itemOwners: {},
  carried: { mydei: null, phainon: null },
  companionSteps: {},
  steps: 0,
  memoryLamp: false,
  bookUnread: false,
  pendingMemory: '',
  completedMemories: [],
  writingPage: 0,
  hintActive: false,
  locationVisited: ['bedroom'],
  resetConfirm: false
});

let S = blankState();
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (saved) {
    S = Object.assign(blankState(), saved);
    S.lang = saved.lang === 'en' ? 'en' : 'zh';
    S.carried = Object.assign(blankState().carried, saved.carried || {});
    S.introHistory = saved.introHistory || [];
    S.premapHistory = saved.premapHistory || [];
    S.locationVisited = saved.locationVisited || ['bedroom'];
    S.pickedUp = saved.pickedUp || [];
    S.itemActions = saved.itemActions || [];
    S.itemOwners = saved.itemOwners || {};
    S.inspectObjects = saved.inspectObjects || [];
    S.resumeInspectObjects = saved.resumeInspectObjects || [];
    S.inspectCompanions = saved.inspectCompanions || [];
    S.blobPosition = saved.blobPosition || [50, 50];
    S.sceneNote = saved.sceneNote || '';
    S.bagReturn = !!saved.bagReturn;
    S.travelTarget = '';
  }
} catch (e) {}

// I remove old prototype fields from saved games without wiping progress.
S.pickedUp = (S.pickedUp || []).filter(id => id !== 'gauntlet');
S.completedMemories = (S.completedMemories || []).filter(id => id !== 'gauntlet');
S.inspectObjects = (S.inspectObjects || []).filter(id => id !== 'gauntlet');
S.resumeInspectObjects = (S.resumeInspectObjects || []).filter(id => id !== 'gauntlet');
if (S.inspectObject === 'gauntlet') S.inspectObject = '';
if (S.pendingMemory === 'gauntlet') { S.pendingMemory = ''; S.memoryLamp = false; S.modal = ''; }
if (S.itemOwners) delete S.itemOwners.gauntlet;
S.memoryReveal = Object.assign(blankState().memoryReveal, S.memoryReveal || {});

if (S.location === 'library') { S.location = 'phainonHome'; S.view = 'outside'; }
if (!PLACES[S.location]) S.location = 'bedroom';
if (!PLACES[S.location].views[S.view]) S.view = 'outside';

// I restore the game after a reload if a saved animation was interrupted.
if (['package-opening', 'orb-expand', 'contents-glimpse'].includes(S.stage)) S.stage = 'package';
if (S.stage === 'flash' || S.stage === 'book-opening') S.stage = 'book-cover';

OBJECTS.forEach(item => {
  item.ownerBag = S.itemOwners[item.id] || item.ownerBag || item.owner;
  if (item.startInBag && !S.pickedUp.includes(item.id)) S.pickedUp.push(item.id);
});
save();

let introTimer = null;
let bookTimer = null;
let flashTimer = null;
let pageTurnTimer = null;
let memoryTypingTimer = null;
let soundContext = null;
let toastTimer = null;

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
}

function isEnglish() { return S.lang === 'en'; }
function uiText(key, zh) { return isEnglish() ? (EN.ui[key] || zh) : zh; }
function characterName(id) { return isEnglish() ? (id === 'phainon' ? 'Phainon' : 'Mydei') : (id === 'phainon' ? '白厄' : '万敌'); }
function placeName(id, place) { return isEnglish() ? EN.places[id].name : place.name; }
function placeArea(id, place) { return isEnglish() ? EN.places[id].area : place.area; }
function viewName(placeId, viewId, view) { return isEnglish() ? EN.places[placeId].views[viewId] : view.label; }
function objectName(item) { return isEnglish() ? EN.objects[item.id].name : item.name; }
function objectActionLabel(item) { return isEnglish() ? (EN.objects[item.id].actionLabel || uiText('view', '查看')) : item.actionLabel; }
function companionName(companion) { return isEnglish() ? EN.companions[companion.id] : companion.name; }
function lineText(line) { return isEnglish() ? (EN.lines[line[1]] || line[1]) : line[1]; }
function openingMessage() { return isEnglish() ? EN.openingMessage : OPENING_MESSAGE; }
function notebookOpening() { return isEnglish() ? EN.notebookOpening : NOTEBOOK_OPENING; }
function idleHint() { return isEnglish() ? EN.idleHint : IDLE_HINT; }
function activeHint() { return isEnglish() ? EN.activeHint : ACTIVE_HINT; }
function endingCopy() { return isEnglish() ? EN.endingCopy : ENDING_COPY; }
function followupCopy() { return isEnglish() ? EN.trailblazerFollowup : TRAILBLAZER_FOLLOWUP; }

function updateLanguageButton() {
  const button = document.getElementById('language-toggle');
  if (!button) return;
  button.hidden = false;
  button.innerHTML = '<span class="language-label">' + (isEnglish() ? '中文' : 'EN') + '</span>';
  button.style.backgroundImage = 'url("' + asset(ASSETS.uiLanguage) + '")';
  const label = isEnglish() ? '切换到中文' : 'Switch language to English';
  button.setAttribute('aria-label', label);
  button.title = label;
}

function toggleLanguage() {
  S.lang = isEnglish() ? 'zh' : 'en';
  if (S.pendingMemory && S.modal === 'book') S.memoryReveal = { memoryId: S.pendingMemory, index: 0, done: false };
  save();
  render();
  if (S.pendingMemory && S.modal === 'book') startMemoryReveal();
}

function soundPing(speaker) {
  try {
    soundContext = soundContext || new (window.AudioContext || window.webkitAudioContext)();
    const osc = soundContext.createOscillator();
    const gain = soundContext.createGain();
    const now = soundContext.currentTime;
    const freq = speaker === 'mydei' ? 250 : 390;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.82, now + 0.09);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(soundContext.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } catch (e) {}
}

function showToast(text) {
  const old = $('.toast');
  if (old) old.remove();
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = text;
  document.body.appendChild(node);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), 2200);
}

function buttonIcon(kind) {
  const icon = { map: ASSETS.uiMap, hint: ASSETS.uiHint, book: ASSETS.uiBook, mydei: ASSETS.uiMydei, phainon: ASSETS.uiPhainon }[kind];
  if (!icon) return '';
  return '<img class="ui-icon" src="' + esc(asset(icon)) + '" alt="" aria-hidden="true">';
}

function storySurface(inner, extraClass) {
  return '<section class="story-screen ' + (extraClass || '') + '">' + inner + '</section>';
}

function parcelArt(opened) {
  return '<div class="parcel ' + (opened ? 'is-open' : '') + '" aria-hidden="true">' +
    '<div class="parcel-shadow"></div><div class="parcel-body"><div class="parcel-front"></div>' +
    '<div class="parcel-side"></div><div class="parcel-top"></div><div class="parcel-tape"></div>' +
    '<div class="parcel-flap parcel-flap-left"></div><div class="parcel-flap parcel-flap-right"></div></div></div>';
}

function renderStoryIntro() {
  const message = openingMessage();
  if (S.stage === 'package') {
    APP.innerHTML = storySurface('<button class="story-art-button parcel-button" data-action="open-package" aria-label="' + uiText('openPackage', '打开快递箱') + '">' +
      '<img class="opening-art parcel-art" src="' + esc(asset(ASSETS.parcel)) + '" alt="快递箱"></button>', 'only-object opening-stage package-stage');
    return;
  }
  if (S.stage === 'package-opening') {
    APP.innerHTML = storySurface('<div class="package-opening-wrap"><img class="opening-art parcel-art parcel-disappearing" src="' + esc(asset(ASSETS.parcel)) + '" alt=""></div>', 'only-object opening-stage package-opening-stage');
    return;
  }
  if (S.stage === 'orb-expand') {
    APP.innerHTML = storySurface('<div class="orb-transition" aria-hidden="true"><img class="orb-flash" src="' + esc(asset(ASSETS.curioFlash)) + '" alt=""><img class="orb-art" src="' + esc(asset(ASSETS.curioOrb)) + '" alt=""></div>', 'opening-stage orb-stage');
    return;
  }
  if (S.stage === 'notice') {
    APP.innerHTML = storySurface('<button class="story-art-button notice-button" data-action="open-letter" aria-label="查看未读讯息">' +
      '<img class="opening-art unread-envelope-art" src="' + esc(asset(ASSETS.unreadEnvelope)) + '" alt="未读讯息"></button>', 'only-object opening-stage notice-stage');
    return;
  }
  if (S.stage === 'letter') {
    APP.innerHTML = storySurface('<button class="message-open-button" data-action="begin-intro-dialogue" aria-label="继续阅读">' +
      dialogueFrameMarkup('trailblazer', message.title, message.body, 'message-card-art') + '</button>', 'opening-stage message-stage');
    return;
  }
  if (S.stage === 'intro-dialogue') {
    const current = INTRO_DIALOGUE[S.introIndex];
    const previous = S.introHistory.slice(-1);
    APP.innerHTML = storySurface(
      '<div class="pinned-letter">' + dialogueFrameMarkup('trailblazer', message.title, message.body, 'pinned-message-art') + '</div>' +
      '<div class="opening-conversation" aria-label="白厄和万敌的对话">' +
      previous.map(line => bubbleMarkup(line, 'dialogue-lift-away')).join('') +
      (current ? bubbleMarkup(current, 'dialogue-rise-in') : '') + '</div>',
      'letter-screen active-conversation'
    );
    return;
  }
  if (S.stage === 'flash') {
    APP.innerHTML = storySurface('<div class="flash-sweep" aria-hidden="true"></div>', 'screen-flash transition-stage');
    return;
  }
  if (S.stage === 'book-cover') {
    APP.innerHTML = storySurface('<button class="story-art-button closed-book-button" data-action="open-opening-book" aria-label="' + uiText('book', '打开笔记本') + '">' +
      '<img class="opening-art closed-book-art" src="' + esc(asset(ASSETS.closedNotebook)) + '" alt="合上的笔记本"></button>', 'only-object opening-stage cover-screen');
    return;
  }
  if (S.stage === 'book-opening') {
    APP.innerHTML = storySurface('<div class="book-opening-transition" aria-hidden="true">' +
      '<img class="book-opening-art" src="' + esc(asset(ASSETS.notebookOpen)) + '" alt="">' +
      '<img class="book-cover-opening-art" src="' + esc(asset(ASSETS.closedNotebook)) + '" alt=""></div>', 'opening-stage book-opening-stage');
    return;
  }
  if (S.stage === 'opening-book') {
    APP.innerHTML = renderOpeningBook();
    return;
  }
  if (S.stage === 'ending') {
    APP.innerHTML = renderEnding();
    return;
  }
  renderWorld();
}

function dialogueFrameMarkup(speaker, name, text, className) {
  const art = speaker === 'mydei' ? ASSETS.dialogueMydei : speaker === 'phainon' ? ASSETS.dialoguePhainon : ASSETS.dialogueTrailblazer;
  return '<div class="dialogue-frame ' + esc(speaker) + ' ' + esc(className || '') + '">' +
    '<img class="dialogue-frame-art" src="' + esc(asset(art)) + '" alt="">' +
    '<div class="dialogue-frame-copy"><span class="dialogue-frame-name">' + esc(name) + '</span><span class="dialogue-frame-text">' + esc(text) + '</span></div></div>';
}

function bubbleMarkup(line, className) {
  const speaker = line[0];
  const who = speaker === 'phainon' ? 'phainon' : 'mydei';
  return dialogueFrameMarkup(who, characterName(who), lineText(line), 'conversation-frame ' + className);
}

function startPackageOpening() {
  clearTimeout(introTimer);
  clearTimeout(flashTimer);
  clearTimeout(pageTurnTimer);
  clearTimeout(bookTimer);
  S.stage = 'package-opening';
  save();
  render();
  introTimer = setTimeout(() => {
    if (S.stage !== 'package-opening') return;
    S.stage = 'orb-expand';
    render();
    flashTimer = setTimeout(() => {
      if (S.stage !== 'orb-expand') return;
      S.stage = 'notice';
      save();
      render();
    }, 920);
  }, 380);
}

function advanceIntro() {
  if (S.introIndex >= 0 && S.introIndex < INTRO_DIALOGUE.length) {
    S.introHistory.push(INTRO_DIALOGUE[S.introIndex]);
  }
  S.introIndex += 1;
  if (S.introIndex >= INTRO_DIALOGUE.length) {
    S.stage = 'flash';
    save();
    render();
    flashTimer = setTimeout(() => {
      S.stage = 'book-cover';
      save();
      render();
    }, 700);
    return;
  }
  save();
  render();
}

function renderOpeningBook() {
  const page = Math.max(0, Math.min(MEMORIES.length, S.notebookPage));
  const showDialogue = S.premapIndex >= 0;
  const memory = page > 0 ? MEMORIES[page - 1] : null;
  const pages = memory ? renderClueSpread(memory, page - 1, 'opening') : renderNotebookOpeningSpread();
  const pageFlip = S.pageTurning ? '<div class="page-flip-sheet ' + S.pageTurning + '" aria-hidden="true"></div>' : '';
  const controls = S.notebookNavReady && !showDialogue
    ? '<button class="book-page-turn-hotspot prev" data-action="opening-page-prev" aria-label="' + uiText('previousPage', '左侧翻到上一页') + '"></button>' +
      '<button class="book-page-turn-hotspot next" data-action="opening-page-next" aria-label="' + uiText('nextPage', '右侧翻到下一页') + '"></button>' +
      '<button class="page-arrow prev" data-action="opening-page-prev" aria-label="' + uiText('previousPage', '上一页') + '">‹</button>' +
      '<button class="page-arrow next" data-action="opening-page-next" aria-label="' + uiText('nextPage', '下一页') + '">›</button>'
    : '';
  const dialogueLines = showDialogue
    ? S.premapHistory.slice(-1).map(line => bubbleMarkup(line, 'dialogue-lift-away')).join('') +
      (NOTEBOOK_PREMAP_DIALOGUE[S.premapIndex] ? bubbleMarkup(NOTEBOOK_PREMAP_DIALOGUE[S.premapIndex], 'dialogue-rise-in') : '')
    : '';
  const dialogueMarkup = showDialogue ? '<div class="premap-conversation" aria-label="万敌和白厄的对话">' + dialogueLines + '</div>' : '';
  return storySurface(
    '<div class="opening-book-stage">' +
    '<div class="book-backdrop">' +
    journalDecorMarkup() + pages + pageFlip + controls + dialogueMarkup +
    '</div></div>',
    'book-screen'
  );
}

function openingPageNext() {
  if (!S.notebookNavReady) return;
  if (S.premapIndex >= 0) {
    advancePremap();
    return;
  }
  turnOpeningPage('next');
}

function openingPagePrev() {
  if (!S.notebookNavReady || S.premapIndex >= 0) return;
  turnOpeningPage('prev');
}

function turnOpeningPage(direction) {
  if (S.pageTurning || !S.notebookNavReady) return;
  if (direction === 'next' && S.notebookPage >= MEMORIES.length) return;
  if (direction === 'prev' && S.notebookPage <= 0) return;
  S.pageTurning = direction;
  render();
  clearTimeout(pageTurnTimer);
  pageTurnTimer = setTimeout(() => {
    if (S.stage !== 'opening-book' || S.premapIndex >= 0) return;
    S.notebookPage += direction === 'next' ? 1 : -1;
    S.pageTurning = '';
    if (S.notebookPage >= 2) {
      S.premapIndex = 0;
      S.premapHistory = [];
    }
    save();
    render();
  }, 620);
}

function advancePremap() {
  if (S.premapIndex < 0) return;
  S.premapHistory.push(NOTEBOOK_PREMAP_DIALOGUE[S.premapIndex]);
  S.premapIndex += 1;
  if (S.premapIndex >= NOTEBOOK_PREMAP_DIALOGUE.length) {
    S.stage = 'world';
    S.location = 'bedroom';
    S.view = 'outside';
    S.notebookPage = 0;
    save();
    render();
    checkMemories();
    return;
  }
  save();
  render();
}

function renderEnding() {
  const ending = endingCopy();
  const followup = followupCopy();
  const first = S.endingIndex < ending.length;
  const line = first ? ending[S.endingIndex] : followup[S.endingIndex - ending.length];
  const last = S.endingIndex >= ending.length + followup.length - 1;
  return storySurface(
    '<div class="ending-confetti" aria-hidden="true">' + confettiBits() + '</div>' +
    '<button class="ending-card" data-action="' + (last ? 'finish' : 'advance-ending') + '">' +
    '<div class="ending-book-mini"><span></span><span></span></div>' +
    '<p>' + esc(line) + '</p>' + (last ? '<strong>' + uiText('completed', '完') + '</strong>' : '') + '</button>',
    'ending-screen'
  );
}

function confettiBits() {
  const colors = ['#f37b86', '#72cbc4', '#efbd7e', '#a57a69', '#f8e9a3', '#a8d7a3'];
  return Array.from({ length: 28 }, (_, i) => '<i style="--x:' + ((i * 37) % 100) + '%;--delay:' + ((i % 9) * -0.19) + 's;--color:' + colors[i % colors.length] + '"></i>').join('');
}

function stageTransition(next) {
  S.stage = next;
  save();
  render();
}

function sceneMarkup() {
  const placeId = PLACES[S.location] ? S.location : 'bedroom';
  const place = PLACES[placeId];
  const sceneAsset = SCENE_ASSETS[place.scene] || place.scene + '.webp';
  const ratios = { bedroom:1.432, phainonHome:1.432, hotel:1.5, market:1.5, square:1.432, garden:1.5, bathhouse:1.5, arena:1.777, restaurant:2.059, wheatField:2, flowerSea:1.432, winery:1.432 };
  const ratio = ratios[placeId] || 1.5;
  const width = Math.max(280, Math.floor(Math.min(1200, window.innerWidth * .9, (window.innerHeight - 270) * ratio)));
  const frameStyle = 'width:' + width + 'px;aspect-ratio:' + ratio + ';';
  const position = Array.isArray(S.blobPosition) ? S.blobPosition : [50,50];
  const zones = (SCENE_ZONES[placeId] || []).map(zone => {
    const left = Math.max(1, Math.min(99, Number(zone.x)));
    const top = Math.max(1, Math.min(99, Number(zone.y)));
    return '<button class="scene-v3-hotspot" data-action="inspect-zone" data-zone="' + esc(zone.id) + '"' +
      ' style="left:' + left + '%;top:' + top + '%;width:' + Number(zone.w) + '%;height:' + Number(zone.h) + '%"' +
      ' aria-label="' + esc(isEnglish() ? zone.name.en : zone.name.zh) + '"></button>';
  }).join('');
  const blobs = S.sceneDialogue ? '' : '<img class="scene-v3-blobs" src="' + esc(asset('scenes/character-blobs.png')) + '" alt=""' +
    ' style="left:' + Number(position[0]) + '%;top:' + Number(position[1]) + '%">';
  const lamp = S.memoryLamp
    ? '<button class="scene-v3-memory" data-action="open-memory" aria-label="' + uiText('newMemory', '查看新回忆') + '" title="' + uiText('newMemory', '查看新回忆') + '">' + buttonIcon('hint') + '</button>'
    : '';
  const noteText = typeof S.sceneNote === 'string' ? S.sceneNote : (isEnglish() ? S.sceneNote.en : S.sceneNote.zh);
  const note = !S.sceneDialogue && noteText
    ? '<p class="scene-v3-note" aria-live="polite">' + esc(noteText) + '</p>' : '<p class="scene-v3-note empty" aria-live="polite"></p>';
  return '<div class="scene-v3-page' + (S.sceneDialogue ? ' has-dialogue' : '') + '">' +
    '<header class="scene-v3-heading"><h1>' + esc(placeName(placeId, place)) + '</h1><span>' + esc(placeArea(placeId, place)) + '</span></header>' +
    '<div class="scene-v3-frame" style="' + frameStyle + '">' +
      '<img class="scene-v3-map" src="' + esc(asset('scenes/' + sceneAsset)) + '" alt="' + esc(placeName(placeId, place)) + '">' +
      '<div class="scene-v3-zones"' + (S.sceneDialogue ? ' aria-hidden="true"' : '') + '>' + zones + '</div>' +
      blobs + lamp +
    '</div>' + (S.sceneDialogue ? renderSceneDialogue() : '') + note +
  '</div>';
}

function objectMemoryComplete(id) {
  const actionFor = { honeyCake: 'cake-dine', dictionary: 'dictionary-buy', salad: 'salad-eat', schedule: 'schedule-view', cookie: 'cookie-feed' };
  return MEMORIES.some(memory => S.completedMemories.includes(memory.id) &&
    ((memory.objectIds || []).includes(id) || (memory.objectAnyIds || []).includes(id) ||
      (actionFor[id] && (memory.itemActions || []).includes(actionFor[id]))));
}

function companionMemoryComplete(id) {
  const memoryId = id === 'baimi' || id === 'dimi' ? 'cats' : 'chimeras';
  return S.completedMemories.includes(memoryId);
}

function renderObjectHotspot(item) {
  const pos = item.position || [50, 58];
  const name = objectName(item) || (isEnglish() ? 'Item' : '物件');
  return '<button class="object-hotspot" data-action="inspect-object" data-object="' + esc(item.id) + '"' +
    ' style="left:' + Number(pos[0]) + '%;top:' + Number(pos[1]) + '%" aria-label="' + esc(name) + '" title="' + esc(name) + '">' +
    '<span class="object-halo"></span><img src="' + esc(asset(item.asset)) + '" alt="">' +
    (item.mode ? '<span class="hotspot-label">' + esc(objectActionLabel(item) || uiText('view', '查看')) + '</span>' : '') + '</button>';
}

function renderCompanionHotspot(companion) {
  return '<button class="companion-hotspot" data-action="inspect-companion" data-companion="' + esc(companion.id) + '"' +
    ' style="left:' + Number(companion.position[0]) + '%;top:' + Number(companion.position[1]) + '%" aria-label="' + esc(companionName(companion)) + '" title="' + esc(companionName(companion)) + '">' +
    '<span class="companion-halo"></span><img src="' + esc(asset(companion.asset)) + '" alt=""></button>';
}

function topControls() {
  const labels = isEnglish() ? EN.iconLabels : ICON_LABELS;
  return '<button class="tool-button map-tool" data-action="open-map" aria-label="' + labels.map + '" title="' + labels.map + '">' +
    buttonIcon('map') + '<span class="tool-tip">' + labels.map + '</span></button>' +
    '<nav class="tool-rail" aria-label="' + uiText('gameTools', '游戏工具') + '">' +
    toolMarkup('hint', labels.hint, 'hint') +
    toolMarkup('phainonBag', labels.phainonBag, 'phainon phainon-tool') +
    toolMarkup('mydeiBag', labels.mydeiBag, 'mydei mydei-tool') +
    toolMarkup('book', labels.book, 'book') +
    '</nav>';
}

function toolMarkup(action, label, kind) {
  const extra = action === 'book' && S.bookUnread ? ' unread' : '';
  return '<button class="tool-button ' + kind + extra + '" data-action="' +
    (action === 'hint' ? 'open-hint' : action === 'book' ? 'open-world-book' : 'open-bag') +
    '" ' + (action === 'phainonBag' ? 'data-owner="phainon"' : action === 'mydeiBag' ? 'data-owner="mydei"' : '') +
    ' aria-label="' + label + '" title="' + label + '">' + buttonIcon(action === 'book' ? 'book' : action === 'hint' ? 'hint' : action === 'phainonBag' ? 'phainon' : 'mydei') +
    '<span class="tool-tip">' + label + '</span></button>';
}

function renderWorld() {
  const map = S.modal === 'map' ? renderMap() : '';
  const modal = S.modal && S.modal !== 'map' ? renderModal() : '';
  APP.innerHTML = '<section class="world-screen">' +
    '<div class="world-top">' + topControls() + '</div>' +
    sceneMarkup() +
    map + modal +
    '</section>';
}

function renderMap() {
  const mapIcons = {
    flowerSea: [135,125], hotel: [125,113], wheatField: [117,118], square: [109,122],
    garden: [132,85], bathhouse: [144,95], market: [87,97], restaurant: [138,102],
    phainonHome: [138,126], bedroom: [76,87], arena: [100,98], winery: [86,115]
  };
  const nodes = Object.keys(PLACES).map(id => {
    const place = PLACES[id];
    const xy = place.map;
    const iconSize = mapIcons[id];
    const current = id === S.location ? ' current' : '';
    return '<button class="map-v3-node' + current + '" data-action="travel" data-location="' + esc(id) + '"' +
      ' style="left:' + xy[0] + '%;top:' + xy[1] + '%;--map-icon-width:' + (iconSize[0] / 2048 * 100) + '%;--map-icon-ratio:' + iconSize[0] + '/' + iconSize[1] + '" aria-label="' + esc(placeName(id, place)) + '">' +
      '<img class="map-v3-icon" src="' + esc(asset('scenes/map-place-icons/' + id + '.png')) + '" alt="">' +
      '<span class="map-v3-label">' + esc(placeName(id, place)) + '</span></button>';
  }).join('');
  const target = S.travelTarget && PLACES[S.travelTarget] ? PLACES[S.travelTarget].map : PLACES[S.location].map;
  const walkers = '<img class="map-v3-walkers' + (S.travelTarget ? ' walking' : '') + '" src="' + esc(asset('scenes/character-blobs.png')) + '"' +
    ' style="left:' + target[0] + '%;top:' + target[1] + '%" alt="">';
  return '<div class="map-overlay map-v3-overlay"><section class="map-sheet map-v3-sheet" role="dialog" aria-modal="true" aria-label="' + uiText('map', '地图') + '">' +
    '<button class="map-close" data-action="close-modal" aria-label="' + uiText('closeMap', '关闭地图') + '">×</button>' +
    '<h2 class="map-v3-title">' + uiText('map', '地图') + '</h2>' +
    '<div class="map-v3-board"><img class="map-v3-art" src="' + esc(asset('scenes/world-map.webp')) + '" alt="">' + nodes + walkers + '</div>' +
  '</section></div>';
}

function renderModal() {
  if (S.modal === 'hint') return renderHintModal();
  if (S.modal === 'book') return renderNotebookModal();
  if (S.modal === 'bag') return renderBagModal();
  if (S.modal === 'object') return renderObjectModal();
  if (S.modal === 'companion') return renderCompanionModal();
  if (S.modal === 'reset') return renderResetModal();
  return '';
}

function modalFrame(title, content, className) {
  return '<div class="modal-shade" data-action="shade-close"><section class="modal-card ' + (className || '') + '" role="dialog" aria-modal="true">' +
    '<div class="modal-head"><h2>' + title + '</h2><button class="modal-close" data-action="close-modal" aria-label="' + uiText('close', '关闭') + '">×</button></div>' +
    content + '</section></div>';
}

function renderHintModal() {
  const text = S.hintActive ? activeHint() : idleHint();
  return modalFrame(uiText('hint', '提示'), '<p class="hint-copy">' + esc(text) + '</p>' +
    '<button class="reset-button" data-action="open-reset">' + uiText('resetProgress', '重置进度') + '</button>', 'hint-card');
}

function renderResetModal() {
  return modalFrame(uiText('resetProgress', '重置进度'),
    '<p class="reset-copy">' + uiText('resetQuestion', '将重置所有进度，不做保留。确定要从收到快递开始吗？') + '</p>' +
    '<div class="reset-actions"><button class="quiet-button" data-action="cancel-reset">' + uiText('cancel', '取消') + '</button>' +
    '<button class="reset-button" data-action="confirm-reset">' + uiText('confirmReset', '确认重置') + '</button></div>', 'reset-card');
}

function renderBagModal() {
  const owner = S.bagOwner;
  const opposite = owner === 'mydei' ? 'phainon' : 'mydei';
  const ownerName = characterName(owner);
  const oppositeName = characterName(opposite);
  const items = S.pickedUp.map(id => OBJECTS.find(item => item.id === id)).filter(item => item && item.ownerBag === owner);
  const mode = S.bagMode;
  const cells = items.length
    ? items.map(item => bagItemMarkup(item, owner, mode)).join('')
    : '<div class="empty-bag">' + Array.from({ length: 6 }, () => '<span></span>').join('') + '</div>';
  const carriedId = S.carried[owner];
  const carried = carriedId ? COMPANIONS.find(p => p.id === carriedId) : null;
  const heroArt = carried ? '<img class="bag-character-art" src="' + esc(asset(ASSETS[owner])) + '" alt="">' : '';
  const companions = COMPANIONS.filter(p => S.carried[owner] === p.id);
  const companionLine = companions.length ? '<p class="held-companion">' + uiText('held', '抱着：') + esc(companionName(companions[0])) + '</p>' : '';
  const actions = mode
    ? '<div class="bulk-actions"><button class="quiet-button" data-action="toggle-bulk">' + uiText('cancel', '取消') + '</button>' +
      '<button class="quiet-button" data-action="select-valid">' + uiText('allValidItems', '全选可放下物品') + '</button>' +
      '<button class="action-button" data-action="transfer-selected" data-owner="' + opposite + '">' + uiText('giveTo', '给') + oppositeName + '</button>' +
      '<button class="discard-button" data-action="drop-selected">' + uiText('drop', '扔下') + '</button></div>'
    : '<div class="bag-actions"><button class="action-button" data-action="toggle-bulk">' + uiText('bulkActions', '批量操作') + '</button>' +
      (carried ? '<button class="quiet-button" data-action="release-companion" data-owner="' + owner + '">' + uiText('release', '放下') + esc(companionName(carried)) + '</button>' : '') +
      '</div>';
  return modalFrame(isEnglish() ? ownerName + "'s Bag" : ownerName + '的背包',
    '<div class="bag-display ' + owner + '">' + heroArt + '<div class="bag-silhouette"></div>' +
    '<div class="bag-circles">' + cells + '</div>' + companionLine + '</div>' +
    (mode ? '<p class="bulk-note">' + uiText('restoreLocation', '放下物品需要回到它原本所在的地方。') + '</p>' : '') + actions,
    'bag-card');
}

function bagItemMarkup(item, owner, mode) {
  const selected = S.selectedItems.includes(item.id);
  const allowed = item.location === S.location && (item.view || 'outside') === S.view;
  const select = mode
    ? '<button class="bag-item-select ' + (selected ? 'selected' : '') + '" data-action="select-item" data-object="' + esc(item.id) + '" aria-label="' + uiText('chooseObject', '选择物件') + '"></button>'
    : '';
  return '<div class="bag-item-cell ' + (selected ? 'selected' : '') + '">' +
    select +
    '<button class="bag-item" data-action="bag-item-detail" data-object="' + esc(item.id) + '" title="' + esc(objectName(item)) + '">' +
    '<span class="bag-item-circle"><img src="' + esc(asset(item.asset)) + '" alt=""></span>' +
    '<span class="bag-item-name">' + esc(objectName(item)) + '</span></button>' +
    (mode && !allowed ? '<span class="location-lock" aria-label="' + uiText('needsOriginalPlace', '需带回原处') + '">⌖</span>' : '') +
    '</div>';
}

function renderObjectModal() {
  const ids = (S.bagReturn ? [S.inspectObject] : (S.inspectObjects && S.inspectObjects.length ? S.inspectObjects : [S.inspectObject])).filter(Boolean);
  const objects = ids.map(id => OBJECTS.find(item => item.id === id)).filter(item => item && (S.bagReturn || !S.pickedUp.includes(item.id)));
  if (!objects.length) return '';
  const cards = objects.map(object => {
    let actions = '';
    if (object.id === 'libraryKey' && S.bagReturn && S.pickedUp.includes('libraryKey') && S.location === 'phainonHome') {
      actions = '<button class="action-button" data-action="object-action" data-step="library-enter">' + uiText('enterLibrary', '进入图书馆') + '</button>';
    } else if (object.mode === 'order-dine') {
      actions = S.itemActions.includes('cake-order')
        ? '<button class="action-button" data-action="object-action" data-step="cake-dine">' + (isEnglish() ? 'Dine in with Mydei' : '与万敌一起堂食') + '</button>'
        : '<button class="action-button" data-action="object-action" data-step="cake-order">' + uiText('orderCake', '点一份黄金蜜饼') + '</button>';
    } else if (object.mode) {
      const action = ({ purchase: object.id === 'honeybrew' ? 'honeybrew-buy' : 'dictionary-buy', eat: 'salad-eat', view: 'schedule-view', feed: 'cookie-feed' })[object.mode];
      actions = '<button class="action-button" data-action="object-action" data-step="' + esc(action) + '">' + esc(objectActionLabel(object) || uiText('view', '查看')) + '</button>';
    }
    return '<article class="item-detail-v3"><div class="item-detail-circle"><img src="' + esc(asset(object.asset)) + '" alt="' + esc(objectName(object)) + '"></div>' +
      '<h3>' + esc(objectName(object)) + '</h3>' +
      '<div class="item-choices item-choices-v3">' + actions +
        '<button class="phainon-choice" data-action="pick-object" data-owner="phainon" data-object="' + esc(object.id) + '">' + uiText('putInPhainonBag', '放入白厄的背包') + '</button>' +
        '<button class="mydei-choice" data-action="pick-object" data-owner="mydei" data-object="' + esc(object.id) + '">' + uiText('putInMydeiBag', '放入万敌的背包') + '</button>' +
      '</div></article>';
  }).join('');
  return modalFrame('', '<div class="item-grid-v3">' + cards + '</div>', 'object-card object-card-v3');
}

function renderCompanionModal() {
  const ids = (S.inspectCompanions && S.inspectCompanions.length ? S.inspectCompanions : [S.inspectCompanion]).filter(Boolean);
  const pets = ids.map(id => COMPANIONS.find(item => item.id === id)).filter(item => item && !Object.values(S.carried).includes(item.id));
  if (!pets.length) return '';
  const cards = pets.map(pet => '<article class="companion-detail-v3"><img src="' + esc(asset(pet.asset)) + '" alt="' + esc(companionName(pet)) + '">' +
    '<h3>' + esc(companionName(pet)) + '</h3><p>' + uiText('whoToHold', '抱给谁？') + '</p><div class="item-choices item-choices-v3">' +
    '<button class="phainon-choice" data-action="hold-companion" data-owner="phainon" data-companion="' + esc(pet.id) + '">' + uiText('phainonHold', '白厄抱着') + '</button>' +
    '<button class="mydei-choice" data-action="hold-companion" data-owner="mydei" data-companion="' + esc(pet.id) + '">' + uiText('mydeiHold', '万敌抱着') + '</button>' +
    '</div></article>').join('');
  return modalFrame('', '<div class="item-grid-v3 companion-grid-v3">' + cards + '</div>', 'object-card object-card-v3');
}

function renderSceneDialogue() {
  const d = S.sceneDialogue;
  if (!d || !d.lines[d.index]) return '';
  const line = d.lines[d.index];
  const who = line[0];
  return '<div class="scene-v3-dialogue ' + esc(who) + '" data-action="advance-scene-dialogue" aria-live="polite">' +
    '<img class="scene-v3-portrait ' + esc(who) + '" src="' + esc(asset(ASSETS[who])) + '" alt="' + esc(characterName(who)) + '">' +
    dialogueFrameMarkup(who, characterName(who), lineText(line), 'scene-v3-bubble') + '</div>';
}

function renderNotebookModal() {
  if (S.pendingMemory) return renderMemoryNotebook();
  const page = Math.max(0, Math.min(MEMORIES.length - 1, S.notebookPage));
  const memory = MEMORIES[page];
  const pages = S.completedMemories.includes(memory.id)
    ? renderMemorySpread(memory, page, false, true)
    : renderClueSpread(memory, page, 'world');
  return '<div class="notebook-overlay" data-action="shade-close"><section class="notebook-modal" role="dialog" aria-modal="true">' +
    '<button class="modal-close book-close" data-action="close-modal" aria-label="' + uiText('closeNotebook', '合上笔记本') + '">×</button>' +
    '<div class="book-backdrop">' + journalDecorMarkup() + pages +
    '<button class="page-arrow prev" data-action="world-page-prev" aria-label="' + uiText('previousPage', '上一页') + '">‹</button>' +
    '<button class="page-arrow next" data-action="world-page-next" aria-label="' + uiText('nextPage', '下一页') + '">›</button></div>' +
    '<span class="book-caption">' + uiText('notebookTitle', '贼灵的“恶作剧”') + '</span></section></div>';
}

function notebookItem(memory) {
  const objectIds = (memory.objectIds || []).concat(memory.objectAnyIds || []);
  const objectItems = objectIds.map(id => OBJECTS.find(item => item.id === id)).filter(Boolean);
  const object = objectItems.find(item => S.pickedUp.includes(item.id)) || objectItems[0] ||
    OBJECTS.find(item => item.id === memory.id);
  if (object) return object;
  const companionAliases = { chimeras: 'honey', cats: 'baimi' };
  const companions = (memory.companionIds || [companionAliases[memory.id]])
    .map(id => COMPANIONS.find(item => item.id === id)).filter(Boolean);
  const companion = companions.find(item => Object.values(S.carried).includes(item.id)) || companions[0];
  return companion ? Object.assign({}, companion, { view: 'outside' }) : null;
}

function itemSourceText(item) {
  const place = PLACES[item.location];
  if (!place) return '';
  const viewId = item.view && place.views[item.view] ? item.view : 'outside';
  const view = place.views[viewId];
  return (isEnglish() ? 'Found at · ' : '取得地点 · ') + viewName(item.location, viewId, view) + ' · ' + placeArea(item.location, place);
}

function notebookItemName(item) {
  if (!item) return '';
  if (!isEnglish()) return item.name || '';
  return (EN.objects[item.id] && EN.objects[item.id].name) || EN.companions[item.id] || item.name || '';
}

function notebookItemKnown(memory, item) {
  if (!item) return false;
  if (S.completedMemories.includes(memory.id) || S.pickedUp.includes(item.id) ||
      (memory.objectAnyIds || []).some(id => S.pickedUp.includes(id)) ||
      (memory.companionIds || []).some(id => Object.values(S.carried).includes(id))) return true;
  return Object.values(S.carried).includes(item.id);
}

function clueKind(memory, item) {
  return notebookItemKnown(memory, item) ? 'full' : (NOTEBOOK_CLUES[memory.id] || []);
}

function paperImage(item, className) {
  if (!item) return '';
  const name = notebookItemName(item);
  const tape = String(item.id).length % 2 ? ASSETS.notebookTapeOne : ASSETS.notebookTapePair;
  return '<figure class="item-photo ' + (className || '') + '">' +
    '<img class="photo-frame-art" src="' + esc(asset(ASSETS.notebookPhotoFrame)) + '" alt="">' +
    '<img class="photo-sticker" src="' + esc(asset(tape)) + '" alt="">' +
    '<img class="photo-object-art" src="' + esc(asset(item.asset)) + '" alt="' + esc(name || '') + '"></figure>';
}

function renderClueSpread(memory, index, context) {
  const item = notebookItem(memory);
  const kind = clueKind(memory, item);
  const fields = kind === 'full' ? ['image', 'name', 'location'] : kind;
  const hasImage = fields.includes('image');
  const hasName = fields.includes('name');
  const hasLocation = fields.includes('location');
  const layout = index % 3;
  const photo = hasImage ? paperImage(item, 'clue-photo photo-layout-' + layout) : '';
  const name = hasName ? '<h2 class="clue-name">' + esc(item ? notebookItemName(item) : memory.title) + '</h2>' : '';
  const source = hasLocation ? '<p class="item-source clue-location">' + esc(itemSourceText(item)) + '</p>' : '';
  return '<div class="open-book world-book notebook-spread clue-spread clue-layout-' + layout + ' ' + esc(context || '') + '">' +
    '<div class="book-pagination">' + (index + 1) + ' / ' + MEMORIES.length + '</div>' +
    '<div class="book-page left-page clue-page clue-art-page"><div class="clue-photo-slot">' + photo + '</div><div class="clue-name-slot">' + name + '</div></div>' +
    '<div class="book-spine"></div><div class="book-page right-page clue-page clue-page-right clue-info-page">' +
    '<div class="clue-location-slot">' + source + '</div></div></div>';
}

function renderNotebookOpeningSpread() {
  const copy = notebookOpening();
  return '<div class="open-book notebook-spread opening-spread">' +
    '<div class="book-page left-page opening-blank-page"></div><div class="book-spine"></div>' +
    '<div class="book-page right-page opening-copy-page"><div class="opening-copy-scroll">' +
    '<p class="opening-copy-quote">' + esc(copy) + '</p>' +
    '</div></div></div>';
}

function journalDecorMarkup() {
  return '<img class="journal-backdrop-art" src="' + esc(asset(ASSETS.notebookOpen)) + '" alt="" aria-hidden="true">';
}

function renderMemorySpread(memory, index, pending, showCount) {
  const item = notebookItem(memory);
  const localized = isEnglish() ? EN.memories[memory.id] : memory;
  const displayName = item ? notebookItemName(item) : localized.title;
  const notes = localized.notes || [];
  const reveal = S.memoryReveal && S.memoryReveal.memoryId === memory.id ? S.memoryReveal : { index: 0, done: !pending };
  const fullRecollection = localized.recollection || '';
  const tokens = isEnglish() ? (fullRecollection.match(/\S+\s*/g) || []) : Array.from(fullRecollection);
  const recollection = pending && !reveal.done ? tokens.slice(0, reveal.index).join('') : fullRecollection;
  const notesReady = !pending || reveal.done;
  const noteMarkup = notes.map(note => {
    const who = note[0];
    const icon = who === 'phainon' ? ASSETS.sunIcon : who === 'mydei' ? ASSETS.gobletIcon : '';
    const signature = (icon ? '<img class="note-speaker-icon" src="' + esc(asset(icon)) + '" alt="">' : '') +
      '<span>' + esc(characterName(who)) + '</span>';
    return '<article class="note-script ' + esc(who || 'shared') + '"><span class="note-signature">' + signature + '</span><p>' + esc(note[1]) + '</p></article>';
  }).join('');
  const leftPage = '<div class="book-page left-page memory-item-page">' +
    paperImage(item, 'memory-photo') + '<h2 class="memory-item-name">' + esc(displayName) + '</h2>' +
    (item ? '<p class="item-source">' + esc(itemSourceText(item)) + '</p>' : '') + '</div>';
  const rightPage = '<div class="book-page right-page memory-writing-page"><div class="memory-writing-scroll">' +
    '<h2 class="memory-heading">' + esc(localized.title) + '</h2>' +
    '<p class="memory-recollection' + (pending && !reveal.done ? ' is-typing' : '') + '" aria-live="polite">' + esc(recollection) + '</p>' +
    (notesReady && noteMarkup ? '<div class="memory-note-stack memory-notes-appear">' + noteMarkup + '</div>' : '') +
    '</div></div>';
  const pageLabel = showCount ? (index + 1) + ' / ' + MEMORIES.length : esc(localized.title);
  return '<div class="open-book world-book notebook-spread memory-spread ' + (pending ? 'pending-memory-spread' : 'saved-memory-spread') + '">' +
    '<div class="book-pagination">' + pageLabel + '</div>' + leftPage + '<div class="book-spine"></div>' + rightPage + '</div>';
}

function renderMemoryNotebook() {
  const memory = MEMORIES.find(item => item.id === S.pendingMemory);
  if (!memory) return '';
  return '<div class="notebook-overlay" data-action="shade-close"><section class="notebook-modal memory-notebook" role="dialog" aria-modal="true">' +
    '<button class="modal-close book-close" data-action="close-memory-book" aria-label="' + uiText('closeNotebook', '合上笔记本') + '">×</button>' +
    '<div class="book-backdrop">' + journalDecorMarkup() + renderMemorySpread(memory, MEMORIES.indexOf(memory), true, false) + '</div>' +
    '<span class="book-caption">' + uiText('notebookTitle', '贼灵的“恶作剧”') + '</span></section></div>';
}

function openOpeningBook() {
  clearTimeout(introTimer);
  clearTimeout(flashTimer);
  clearTimeout(pageTurnTimer);
  S.stage = 'book-opening';
  S.notebookPage = 0;
  S.notebookNavReady = false;
  S.pageTurning = '';
  S.premapIndex = -1;
  S.premapHistory = [];
  save();
  render();
  clearTimeout(bookTimer);
  bookTimer = setTimeout(() => {
    if (S.stage === 'book-opening') {
      S.stage = 'opening-book';
      S.notebookNavReady = true;
      save();
      render();
    }
  }, 980);
}

function openWorldBook() {
  S.modal = 'book';
  S.bookUnread = false;
  save();
  render();
}

function openMemoryBook() {
  if (!S.pendingMemory) return;
  S.modal = 'book';
  S.bookUnread = false;
  S.writingPage = 0;
  S.memoryReveal = { memoryId: S.pendingMemory, index: 0, done: false };
  save();
  render();
  startMemoryReveal();
}

function startMemoryReveal() {
  clearTimeout(memoryTypingTimer);
  const memory = MEMORIES.find(item => item.id === S.pendingMemory);
  if (!memory || S.modal !== 'book') return;
  const localized = isEnglish() ? EN.memories[memory.id] : memory;
  const text = localized.recollection || '';
  const tokens = isEnglish() ? (text.match(/\S+\s*/g) || []) : Array.from(text);
  if (!S.memoryReveal || S.memoryReveal.memoryId !== memory.id) S.memoryReveal = { memoryId: memory.id, index: 0, done: false };
  const step = () => {
    if (S.modal !== 'book' || S.pendingMemory !== memory.id) return;
    S.memoryReveal.index = Math.min(tokens.length, (S.memoryReveal.index || 0) + 1);
    S.memoryReveal.done = S.memoryReveal.index >= tokens.length;
    save();
    render();
    if (!S.memoryReveal.done) memoryTypingTimer = setTimeout(step, isEnglish() ? 82 : 42);
  };
  if (!tokens.length) {
    S.memoryReveal.done = true;
    save();
    render();
    return;
  }
  if (S.memoryReveal.done) return;
  memoryTypingTimer = setTimeout(step, isEnglish() ? 82 : 42);
}

function worldPageNext() {
  S.notebookPage = Math.min(MEMORIES.length - 1, S.notebookPage + 1);
  save();
  render();
}

function worldPagePrev() {
  S.notebookPage = Math.max(0, S.notebookPage - 1);
  save();
  render();
}

function closeMemoryBook() {
  const memory = MEMORIES.find(item => item.id === S.pendingMemory);
  if (!memory) return;
  clearTimeout(memoryTypingTimer);
  if (!S.completedMemories.includes(memory.id)) S.completedMemories.push(memory.id);
  S.modal = '';
  S.pendingMemory = '';
  S.bookUnread = false;
  S.memoryLamp = false;
  S.memoryReveal = { memoryId: '', index: 0, done: false };
  save();
  render();
  if (Array.isArray(memory.dialogue) && memory.dialogue.length) {
    S.sceneDialogue = { lines: memory.dialogue, index: 0, kind: 'memory' };
    render();
  } else {
    checkEnding();
  }
}

function closeModal() {
  if (S.modal === 'book' && S.pendingMemory) return;
  if (S.bagReturn) {
    S.bagReturn = false;
    S.modal = 'bag';
    S.inspectObject = '';
    save();
    render();
    return;
  }
  S.modal = '';
  S.inspectObject = '';
  S.inspectCompanion = '';
  S.inspectObjects = [];
  S.inspectCompanions = [];
  S.bagMode = false;
  S.selectedItems = [];
  save();
  render();
  checkMemories();
}

function openBag(owner) {
  S.modal = 'bag';
  S.bagOwner = owner;
  S.bagMode = false;
  S.selectedItems = [];
  save();
  render();
}

function currentBagItems() {
  return S.pickedUp.map(id => OBJECTS.find(item => item.id === id)).filter(item => item && item.ownerBag === S.bagOwner);
}

function toggleBulk() {
  S.bagMode = !S.bagMode;
  S.selectedItems = [];
  save();
  render();
}

function toggleSelected(id) {
  const item = OBJECTS.find(o => o.id === id);
  if (!item || item.location !== S.location || (item.view || 'outside') !== S.view) {
    showToast(uiText('restoreLocation', '若要放下物品，请先回到它原本所在的地方。'));
    return;
  }
  S.selectedItems = S.selectedItems.includes(id)
    ? S.selectedItems.filter(itemId => itemId !== id)
    : S.selectedItems.concat(id);
  save();
  render();
}

function selectValidItems() {
  S.selectedItems = currentBagItems()
    .filter(item => item.location === S.location && (item.view || 'outside') === S.view)
    .map(item => item.id);
  save();
  render();
}

function transferSelected(owner) {
  S.selectedItems.forEach(id => {
    const item = OBJECTS.find(o => o.id === id);
    if (item) { item.ownerBag = owner; S.itemOwners[id] = owner; }
  });
  S.selectedItems = [];
  S.bagMode = false;
  save();
  render();
  checkMemories();
}

function dropSelected() {
  const valid = S.selectedItems.filter(id => {
    const item = OBJECTS.find(o => o.id === id);
    return item && item.location === S.location && (item.view || 'outside') === S.view;
  });
  if (valid.length !== S.selectedItems.length) {
    showToast(uiText('restoreLocation', '若要放下物品，请先回到它原本所在的地方。'));
  }
  S.pickedUp = S.pickedUp.filter(id => !valid.includes(id));
  S.selectedItems = [];
  S.bagMode = false;
  save();
  render();
}

function objectPicked(id, owner) {
  const item = OBJECTS.find(o => o.id === id);
  if (!item) return;
  if (S.bagReturn && S.pickedUp.includes(id)) {
    item.ownerBag = owner; S.itemOwners[id] = owner; S.bagOwner = owner;
    S.bagReturn = false; S.inspectObject = ''; S.inspectObjects = [];
    S.modal = 'bag'; S.bagMode = false; S.selectedItems = [];
    save(); render(); checkMemories(); return;
  }
  if (S.pickedUp.includes(id)) return;
  item.ownerBag = owner; S.itemOwners[id] = owner; S.pickedUp.push(id);
  S.inspectObject = '';
  S.inspectObjects = (S.inspectObjects || []).filter(itemId => itemId !== id);
  S.modal = S.inspectObjects.length ? 'object' : '';
  S.hintActive = true;
  save(); render();
  if (!S.firstPickupHandled) {
    S.firstPickupHandled = true;
    const bucket = item.owner === 'mydei' ? 'mydei' : item.owner === 'phainon' ? 'phainon' : 'shared';
    startSceneDialogue(ITEM_DIALOGUES[bucket], 'first-pickup');
  } else checkMemories();
}

function startSceneDialogue(lines, kind) {
  if (S.sceneDialogue) return;
  S.resumeInspectObjects = kind === 'first-pickup' ? (S.inspectObjects || []).slice() : [];
  S.modal = ''; S.sceneNote = ''; S.inspectObject = ''; S.inspectCompanion = '';
  S.inspectObjects = []; S.inspectCompanions = [];
  S.sceneDialogue = { lines: lines, index: 0, kind: kind || 'memory' };
  save(); render();
  if (lines[0]) soundPing(lines[0][0]);
}

function advanceSceneDialogue() {
  if (!S.sceneDialogue) return;
  S.sceneDialogue.index += 1;
  if (S.sceneDialogue.index >= S.sceneDialogue.lines.length) {
    const kind = S.sceneDialogue.kind;
    S.sceneDialogue = null;
    if (kind === 'first-pickup') {
      S.inspectObjects = (S.resumeInspectObjects || []).filter(id => !S.pickedUp.includes(id));
      S.resumeInspectObjects = [];
      S.inspectObject = S.inspectObjects[0] || '';
      S.modal = S.inspectObjects.length ? 'object' : '';
    }
    save();
    render();
    if (kind === 'first-pickup') {
      S.hintActive = true;
      save();
      checkMemories();
    } else {
      if (!checkEnding()) checkMemories();
    }
    return;
  }
  const line = S.sceneDialogue.lines[S.sceneDialogue.index];
  save();
  render();
  soundPing(line[0]);
}

function inspectObject(id) {
  if (S.sceneDialogue) return;
  S.sceneNote = '';
  S.inspectObject = id;
  S.modal = 'object';
  render();
}

function inspectZone(zoneId) {
  if (S.sceneDialogue) return;
  const zone = (SCENE_ZONES[S.location] || []).find(item => item.id === zoneId);
  if (!zone) return;
  // I move Phainon and Mydei's icons to the spot I click.
  S.blobPosition = [zone.x, zone.y];
  S.sceneNote = '';
  S.inspectObjects = (zone.objects || []).filter(id => {
    const item = OBJECTS.find(entry => entry.id === id);
    return item && !S.pickedUp.includes(id);
  });
  S.inspectCompanions = (zone.companions || []).filter(id => {
    const pet = COMPANIONS.find(entry => entry.id === id);
    return pet && !Object.values(S.carried).includes(id) && !companionMemoryComplete(id);
  });
  S.inspectObject = S.inspectObjects[0] || '';
  S.inspectCompanion = S.inspectCompanions[0] || '';
  S.bagReturn = false;
  if (S.inspectObjects.length) S.modal = 'object';
  else if (S.inspectCompanions.length) S.modal = 'companion';
  else {
    S.modal = '';
    S.sceneNote = zone.note;
  }
  save();
  render();
}

function performObjectAction(step) {
  if (!S.itemActions.includes(step)) S.itemActions.push(step);
  S.hintActive = true;
  if (step === 'cake-order') {
    save();
    render();
    showToast(uiText('orderDone', '点餐完成。等万敌忙完，一起堂食吧。'));
    return;
  }
  S.modal = '';
  S.bagReturn = false;
  S.inspectObject = '';
  save();
  render();
  if (step === 'honeybrew-buy') showToast(uiText('honeybrewPurchased', '买下了法吉娜蜜酿。'));
  checkMemories();
}

function inspectCompanion(id) {
  if (S.sceneDialogue) return;
  S.sceneNote = '';
  S.inspectCompanion = id;
  S.modal = 'companion';
  render();
}

function holdCompanion(id, owner) {
  const pet = COMPANIONS.find(item => item.id === id);
  if (!pet) return;
  if (S.carried[owner]) {
    showToast(characterName(owner) + uiText('companionAlready', '已经抱着一只小家伙了。'));
    return;
  }
  if (Object.values(S.carried).includes(id)) return;
  S.carried[owner] = id;
  S.companionSteps[id] = 0;
  S.modal = '';
  S.inspectCompanion = '';
  save();
  render();
  checkMemories();
}

function releaseCompanion(owner) {
  const id = S.carried[owner];
  if (!id) return;
  S.carried[owner] = null;
  S.companionSteps[id] = 0;
  save();
  render();
}

function moveToLocation(id) {
  if (!PLACES[id] || id === S.location || S.travelTarget) return;
  S.travelTarget = id;
  render();
  setTimeout(() => {
    const petOwners = ['mydei', 'phainon'];
    petOwners.forEach(owner => {
      const petId = S.carried[owner];
      if (!petId) return;
      S.companionSteps[petId] = (S.companionSteps[petId] || 0) + 1;
      const threshold = 3 + (petId.length % 2);
      if (S.companionSteps[petId] >= threshold && Math.random() < 0.46) {
        S.carried[owner] = null;
        S.companionSteps[petId] = 0;
        S.companionAway = S.companionAway || {};
        S.companionAway[petId] = true;
      }
    });
    S.location = id;
    S.view = 'outside';
    S.sceneDialogue = null;
    S.blobPosition = [50,50];
    S.sceneNote = '';
    S.inspectObjects = [];
    S.inspectCompanions = [];
    S.steps += 1;
    if (!S.locationVisited.includes(id)) S.locationVisited.push(id);
    S.travelTarget = '';
    S.modal = '';
    save();
    render();
    const away = S.companionAway || {};
    if (Object.keys(away).some(petId => away[petId])) {
      S.companionAway = {};
      showToast(uiText('ranHome', '有小家伙跑回生命花园了。'));
    }
    checkMemories(id === 'square' ? 'ring' : '');
  }, 850);
}

function toggleDoor() {
  const place = PLACES[S.location];
  if (!place || !place.door) return;
  S.view = S.view === 'outside' ? 'inside' : 'outside';
  save();
  render();
  checkMemories();
}

function checkMemories(preferredId) {
  if (S.pendingMemory || S.memoryLamp || S.sceneDialogue || (S.modal && S.modal !== 'bag')) return;
  const eligible = item => {
    if (S.completedMemories.includes(item.id)) return false;
    if (item.location !== S.location || (item.view || 'outside') !== S.view) return false;
    const found = S.pickedUp;
    if (!(item.objectIds || []).every(id => found.includes(id))) return false;
    if ((item.objectAnyIds || []).length && !item.objectAnyIds.some(id => found.includes(id))) return false;
    if (!(item.itemActions || []).every(action => S.itemActions.includes(action))) return false;
    const carried = Object.values(S.carried);
    if (!(item.companionIds || []).every(id => carried.includes(id))) return false;
    if (item.objectOwners && !Object.entries(item.objectOwners).every(([id, owner]) => {
      const object = OBJECTS.find(entry => entry.id === id);
      return found.includes(id) && object && (S.itemOwners[id] || object.ownerBag || object.owner) === owner;
    })) return false;
    return true;
  };
  const preferred = preferredId && MEMORIES.find(item => item.id === preferredId);
  const memory = (preferred && eligible(preferred) ? preferred : null) || MEMORIES.find(eligible);
  if (!memory) return;
  S.pendingMemory = memory.id;
  S.memoryLamp = true;
  save();
  render();
}

function checkEnding() {
  if (MEMORIES.length && MEMORIES.every(memory => S.completedMemories.includes(memory.id))) {
    S.endingIndex = 0;
    S.stage = 'ending';
    S.modal = '';
    save();
    render();
    return true;
  }
  return false;
}

function advanceEnding() {
  const last = endingCopy().length + followupCopy().length - 1;
  if (S.endingIndex >= last) return;
  S.endingIndex += 1;
  save();
  render();
}

function startReset() {
  S.resetConfirm = true;
  S.modal = 'reset';
  render();
}

function confirmReset() {
  clearTimeout(introTimer);
  clearTimeout(bookTimer);
  clearTimeout(flashTimer);
  clearTimeout(pageTurnTimer);
  clearTimeout(memoryTypingTimer);
  localStorage.removeItem(SAVE_KEY);
  const language = S.lang;
  S = blankState();
  S.lang = language;
  save();
  render();
}

function handleClick(event) {
  const button = event.target.closest('[data-action]');
  if (button) {
    event.preventDefault();
    const action = button.dataset.action;
    if (action === 'open-package') { S.packageOpen = true; startPackageOpening(); return; }
    if (action === 'open-curio') { S.stage = 'notice'; save(); render(); return; }
    if (action === 'open-letter') { S.stage = 'letter'; save(); render(); return; }
    if (action === 'begin-intro-dialogue') { S.stage = 'intro-dialogue'; S.introIndex = 0; save(); render(); return; }
    if (action === 'advance-intro') { advanceIntro(); return; }
    if (action === 'open-opening-book') { openOpeningBook(); return; }
    if (action === 'opening-page-next') { openingPageNext(); return; }
    if (action === 'opening-page-prev') { openingPagePrev(); return; }
    if (action === 'advance-premap') { advancePremap(); return; }
    if (action === 'advance-ending') { advanceEnding(); return; }
    if (action === 'finish') { return; }
    if (action === 'open-map') { S.modal = 'map'; render(); return; }
    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'shade-close') {
      if (event.target === button && !S.pendingMemory) closeModal();
      return;
    }
    if (action === 'open-hint') { S.modal = 'hint'; render(); return; }
    if (action === 'open-reset') { startReset(); return; }
    if (action === 'cancel-reset') { S.modal = 'hint'; render(); return; }
    if (action === 'confirm-reset') { confirmReset(); return; }
    if (action === 'open-world-book') { if (S.pendingMemory) openMemoryBook(); else openWorldBook(); return; }
    if (action === 'open-memory') { openMemoryBook(); return; }
    if (action === 'world-page-next') { worldPageNext(); return; }
    if (action === 'world-page-prev') { worldPagePrev(); return; }
    if (action === 'close-memory-book') { closeMemoryBook(); return; }
    if (action === 'open-bag') { openBag(button.dataset.owner); return; }
    if (action === 'toggle-bulk') { toggleBulk(); return; }
    if (action === 'select-item') { toggleSelected(button.dataset.object); return; }
    if (action === 'select-valid') { selectValidItems(); return; }
    if (action === 'transfer-selected') { transferSelected(button.dataset.owner); return; }
    if (action === 'drop-selected') { dropSelected(); return; }
    if (action === 'bag-item-detail') {
      if (S.bagMode) { toggleSelected(button.dataset.object); return; }
      const item = OBJECTS.find(o => o.id === button.dataset.object);
      if (item) {
        S.modal = 'object'; S.inspectObject = item.id; S.inspectObjects = [];
        S.inspectCompanion = ''; S.inspectCompanions = []; S.bagReturn = true; render();
      }
      return;
    }
    if (action === 'pick-object') { objectPicked(button.dataset.object, button.dataset.owner); return; }
    if (action === 'object-action') { performObjectAction(button.dataset.step); return; }
    if (action === 'inspect-object') { inspectObject(button.dataset.object); return; }
    if (action === 'inspect-companion') { inspectCompanion(button.dataset.companion); return; }
    if (action === 'inspect-zone') { inspectZone(button.dataset.zone); return; }
    if (action === 'hold-companion') { holdCompanion(button.dataset.companion, button.dataset.owner); return; }
    if (action === 'release-companion') { releaseCompanion(button.dataset.owner); return; }
    if (action === 'travel') { moveToLocation(button.dataset.location); return; }
    if (action === 'door') { toggleDoor(); return; }
    if (action === 'advance-scene-dialogue') { advanceSceneDialogue(); return; }
  }
  const tap = event.target.closest('[data-story-tap]');
  if (tap && S.stage === 'letter') {
    S.stage = 'intro-dialogue';
    S.introIndex = 0;
    save();
    render();
    return;
  }
  if (S.stage === 'intro-dialogue') {
    event.preventDefault();
    advanceIntro();
    return;
  }
  if (S.stage === 'opening-book' && S.premapIndex >= 0) {
    event.preventDefault();
    advancePremap();
    return;
  }
  if (S.stage === 'opening-book' && S.notebookNavReady) {
    const bounds = typeof APP.getBoundingClientRect === 'function' ? APP.getBoundingClientRect() : { left: 0, width: window.innerWidth || 1 };
    const x = Number.isFinite(event.clientX) ? event.clientX : bounds.left + bounds.width / 2;
    if (x >= bounds.left + bounds.width / 2) openingPageNext();
    else openingPagePrev();
  }
}

APP.addEventListener('click', handleClick);
document.getElementById('language-toggle').addEventListener('click', toggleLanguage);
function handleKeydown(event) {
  if (event.repeat) return;
  if (event.key === 'Escape' && S.modal && !S.pendingMemory) closeModal();
  if (S.stage === 'opening-book' && event.key === 'ArrowRight') {
    event.preventDefault();
    openingPageNext();
    return;
  }
  if (S.stage === 'opening-book' && event.key === 'ArrowLeft') {
    event.preventDefault();
    openingPagePrev();
    return;
  }
  if (!['Enter', ' '].includes(event.key)) return;
  const target = event.target;
  const interactive = target && typeof target.closest === 'function' && target.closest('button, a, input, textarea, select, [contenteditable="true"]');
  if (interactive) return;
  if (['package', 'notice', 'letter', 'intro-dialogue', 'book-cover'].includes(S.stage)) {
    event.preventDefault();
    if (S.stage === 'package') startPackageOpening();
    else if (S.stage === 'notice') { S.stage = 'letter'; save(); render(); }
    else if (S.stage === 'letter') { S.stage = 'intro-dialogue'; S.introIndex = 0; save(); render(); }
    else if (S.stage === 'intro-dialogue') advanceIntro();
    else if (S.stage === 'book-cover') openOpeningBook();
    return;
  }
  if (S.stage === 'opening-book' && S.notebookNavReady) {
    event.preventDefault();
    openingPageNext();
  }
}
if (typeof document.addEventListener === 'function') document.addEventListener('keydown', handleKeydown);
else APP.addEventListener('keydown', handleKeydown);

function render() {
  clearTimeout(bookTimer);
  document.documentElement.lang = isEnglish() ? 'en' : 'zh-CN';
  document.title = isEnglish() ? EN.ui.notebookTitle : '贼灵的“恶作剧”';
  updateLanguageButton();
  if (S.stage !== 'opening-book') S.notebookNavReady = false;
  if (S.stage === 'ending' && S.endingIndex == null) S.endingIndex = 0;
  renderStoryIntro();
  if (S.modal === 'book' && S.stage === 'world') {
    const overlay = S.pendingMemory ? renderMemoryNotebook() : renderNotebookModal();
    const world = $('.world-screen');
    if (world && !$('.notebook-overlay', world)) world.insertAdjacentHTML('beforeend', overlay);
  }
}

render();
if (S.modal === 'book' && S.pendingMemory) startMemoryReveal();
