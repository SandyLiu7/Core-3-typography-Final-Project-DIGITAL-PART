const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const project = path.join(__dirname, '..');

function createPrototype() {
  const timerJobs = [];
  const app = {
    innerHTML: '',
    listeners: {},
    addEventListener(name, listener) { this.listeners[name] = listener; },
    querySelector() { return null; }
  };
  const languageToggle = {
    innerHTML: '',
    hidden: false,
    style: {},
    addEventListener() {},
    setAttribute() {}
  };
  const document = {
    title: '',
    documentElement: { lang: '' },
    body: { appendChild() {} },
    getElementById(id) {
      return id === 'app' ? app : id === 'language-toggle' ? languageToggle : null;
    },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    createElement() {
      return { remove() {}, style: {}, classList: { add() {}, remove() {} } };
    }
  };
  const context = {
    document,
    window: { innerWidth: 1440, innerHeight: 1000 },
    localStorage: { getItem() { return null; }, setItem() {} },
    setTimeout(fn, delay) {
      const id = timerJobs.length + 1;
      timerJobs.push({ id, fn, delay });
      return id;
    },
    clearTimeout() {},
    console,
    timerJobs
  };

  vm.createContext(context);
  const dataScript = fs.readFileSync(path.join(project, 'data.js'), 'utf8');
  const appScript = fs.readFileSync(path.join(project, 'app.js'), 'utf8');
  const expose = `
    render = () => {};
    showToast = () => {};
    globalThis.__test = {
      getState: () => S,
      getData: () => ({ ASSETS, PLACES, SCENE_ASSETS, SCENE_ZONES, OBJECTS, COMPANIONS, MEMORIES }),
      reset() {
        S = blankState();
        S.stage = 'world';
        S.firstPickupHandled = true;
        OBJECTS.forEach(item => { item.ownerBag = item.owner; });
        timerJobs.length = 0;
      },
      functions: {
        sceneMarkup, inspectZone, renderObjectModal, renderCompanionModal, renderBagModal, closeModal,
        objectPicked, performObjectAction, holdCompanion, moveToLocation, checkMemories,
        openMemoryBook, closeMemoryBook, advanceSceneDialogue, advanceEnding, renderEnding,
        endingCopy, followupCopy
      },
      actionFor: {
        'cake-order': 'honeyCake', 'cake-dine': 'honeyCake',
        'dictionary-buy': 'dictionary', 'library-enter': 'libraryKey',
        'salad-eat': 'salad', 'schedule-view': 'schedule',
        'cookie-feed': 'cookie', 'honeybrew-buy': 'honeybrew'
      }
    };
  `;
  vm.runInContext(`${dataScript}\n${appScript}\n${expose}`, context, { filename: 'memory-palace.js' });
  return { ...context.__test, timerJobs };
}

function objectZone(data, objectId) {
  return Object.entries(data.SCENE_ZONES)
    .flatMap(([location, zones]) => zones
      .filter(zone => (zone.objects || []).includes(objectId))
      .map(zone => ({ location, zone })))[0];
}

function companionZone(data, companionId) {
  return Object.entries(data.SCENE_ZONES)
    .flatMap(([location, zones]) => zones
      .filter(zone => (zone.companions || []).includes(companionId))
      .map(zone => ({ location, zone })))[0];
}

function finishPendingMemory(testApp, memory) {
  const state = testApp.getState();
  const functions = testApp.functions;
  assert.equal(state.pendingMemory, memory.id, `${memory.id} should become pending`);
  assert.equal(state.memoryLamp, true, `${memory.id} should show the new-memory control`);
  functions.openMemoryBook();
  assert.equal(state.modal, 'book', `${memory.id} notebook should open`);
  functions.closeMemoryBook();
  let guard = 0;
  while (state.sceneDialogue && guard++ < 20) functions.advanceSceneDialogue();
  assert.equal(state.sceneDialogue, null, `${memory.id} dialogue should finish`);
  assert.ok(state.completedMemories.includes(memory.id), `${memory.id} should be archived`);
}

function triggerMemory(testApp, memory, completed) {
  const { getState, getData, functions, reset, timerJobs } = testApp;
  const data = getData();
  reset();
  const state = getState();
  state.location = memory.location;
  state.completedMemories = completed.slice();

  if (memory.id === 'ring') {
    state.pickedUp.push('ring');
    state.itemOwners.ring = 'mydei';
    data.OBJECTS.find(item => item.id === 'ring').ownerBag = 'mydei';
  }

  for (const id of [...(memory.objectIds || []), ...(memory.objectAnyIds || [])]) {
    const item = data.OBJECTS.find(entry => entry.id === id);
    assert.ok(item, `Unknown required object ${id} for ${memory.id}`);
    if (item.startInBag) {
      if (!state.pickedUp.includes(id)) state.pickedUp.push(id);
      state.itemOwners[id] = item.owner;
      item.ownerBag = item.owner;
      continue;
    }

    const source = objectZone(data, id);
    assert.ok(source, `No clickable source zone for ${id}`);
    state.location = source.location;
    functions.inspectZone(source.zone.id);
    assert.ok(state.inspectObjects.includes(id), `${id} should appear from ${source.zone.id}`);

    if (id === 'salad') {
      functions.performObjectAction('salad-eat');
      functions.inspectZone(source.zone.id);
    }

    const owner = (memory.objectOwners && memory.objectOwners[id]) || item.owner || 'phainon';
    functions.objectPicked(id, owner);

    if (id === 'libraryKey') {
      state.bagReturn = true;
      state.inspectObject = 'libraryKey';
      state.inspectObjects = [];
      state.modal = 'object';
      assert.match(functions.renderObjectModal(), /data-step="library-enter"/,
        'The carried library key should offer the enter-library action at Phainon’s home');
    }
  }

  const actionsDone = new Set();
  for (const action of memory.itemActions || []) {
    if (actionsDone.has(action)) continue;
    const objectId = testApp.actionFor[action];
    assert.ok(objectId, `No UI action maps to ${action}`);
    const source = objectZone(data, objectId);
    assert.ok(source, `No clickable source zone for action object ${objectId}`);

    if (action === 'library-enter') {
      state.location = memory.location;
      functions.performObjectAction(action);
      actionsDone.add(action);
    } else if (action === 'cake-order') {
      state.location = source.location;
      functions.inspectZone(source.zone.id);
      assert.match(functions.renderObjectModal(), /data-step="cake-order"/,
        'Golden Honeycake should offer ordering');
      functions.performObjectAction('cake-order');
      assert.match(functions.renderObjectModal(), /data-step="cake-dine"/,
        'Dine-in should appear after ordering');
      functions.performObjectAction('cake-dine');
      actionsDone.add('cake-order');
      actionsDone.add('cake-dine');
    } else if (action === 'cake-dine' && actionsDone.has('cake-order')) {
      continue;
    } else if (action === 'salad-eat' && state.itemActions.includes(action)) {
      actionsDone.add(action);
    } else {
      state.location = source.location;
      functions.inspectZone(source.zone.id);
      assert.ok(functions.renderObjectModal().includes(`data-step="${action}"`),
        `${objectId} should offer ${action}`);
      functions.performObjectAction(action);
      actionsDone.add(action);
    }
  }

  if (memory.companionIds && memory.companionIds.length) {
    for (let index = 0; index < memory.companionIds.length; index++) {
      const id = memory.companionIds[index];
      const source = companionZone(data, id);
      assert.ok(source, `No clickable source zone for companion ${id}`);
      if (memory.id === 'cats') {
        state.location = 'market';
        if (index === 0) functions.inspectZone('cat-stall');
        functions.holdCompanion(id, index === 0 ? 'mydei' : 'phainon');
      } else {
        state.location = 'garden';
        if (index === 0) functions.inspectZone('sunny-lawn');
        functions.holdCompanion(id, index === 0 ? 'phainon' : 'mydei');
      }
    }
  }

  if (memory.id === 'cats') {
    assert.equal(state.pendingMemory, '', 'The cat memory should wait until they reach the Garden of Life');
    functions.moveToLocation('garden');
    const travel = timerJobs.find(job => job.delay === 850);
    assert.ok(travel, 'Travel to the Garden should be scheduled');
    travel.fn();
  } else {
    state.location = memory.location;
    if (state.modal === 'object') functions.closeModal();
    functions.checkMemories();
  }

  finishPendingMemory(testApp, memory);
  return state;
}

test('Every illustration referenced by the current app exists', () => {
  const { getData } = createPrototype();
  const data = getData();
  const referenced = new Set([
    ...Object.values(data.ASSETS),
    ...data.OBJECTS.map(item => item.asset),
    ...data.COMPANIONS.map(item => item.asset),
    ...Object.keys(data.PLACES).map(id => `scenes/map-place-icons/${id}.png`),
    'scenes/character-blobs.png', 'scenes/world-map.webp'
  ]);
  for (const filename of referenced) {
    assert.ok(fs.existsSync(path.join(project, 'assets', filename)), `Missing asset: ${filename}`);
  }
  for (const filename of Object.values(data.SCENE_ASSETS)) {
    assert.ok(fs.existsSync(path.join(project, 'assets', 'scenes', filename)), `Missing scene: ${filename}`);
  }
});

test('Every object opens from its mapped scene zone or its starting bag', () => {
  const testApp = createPrototype();
  const data = testApp.getData();
  const functions = testApp.functions;

  assert.equal(data.MEMORIES.length, 23);
  assert.ok(testApp.getState().pickedUp.includes('ring'), 'The signet ring should start in Mydei’s bag');

  const memoryObjectIds = new Set(data.MEMORIES.flatMap(memory => [
    ...(memory.objectIds || []), ...(memory.objectAnyIds || []),
    ...(memory.itemActions || []).map(action => testApp.actionFor[action]).filter(Boolean)
  ]));
  for (const item of data.OBJECTS) {
    assert.ok(memoryObjectIds.has(item.id), `${item.id} should be connected to a memory trigger`);
  }
  const memoryCompanionIds = new Set(data.MEMORIES.flatMap(memory => memory.companionIds || []));
  for (const companion of data.COMPANIONS) {
    assert.ok(memoryCompanionIds.has(companion.id), `${companion.id} should be connected to a memory trigger`);
  }

  for (const item of data.OBJECTS) {
    testApp.reset();
    const state = testApp.getState();
    state.location = item.location;

    if (item.startInBag) {
      state.pickedUp.push(item.id);
      state.itemOwners[item.id] = item.owner;
      item.ownerBag = item.owner;
      state.bagOwner = item.owner;
      assert.ok(functions.renderBagModal().includes(item.name), `${item.id} should appear in its starting bag`);
      continue;
    }

    const source = objectZone(data, item.id);
    assert.ok(source, `No source hotspot for ${item.id}`);
    assert.equal(source.location, item.location, `${item.id} hotspot is in the wrong scene`);
    functions.inspectZone(source.zone.id);
    assert.equal(state.modal, 'object', `${item.id} should open an object popup`);
    assert.ok(state.inspectObjects.includes(item.id), `${item.id} should be in the popup state`);
    const card = functions.renderObjectModal();
    assert.ok(card.includes(item.name), `${item.id} name should be in its popup`);
    assert.ok(card.includes(`data-object="${item.id}"`), `${item.id} should have an object control`);

    const actionByMode = {
      'order-dine': 'cake-order', purchase: item.id === 'honeybrew' ? 'honeybrew-buy' : 'dictionary-buy',
      eat: 'salad-eat', view: 'schedule-view', feed: 'cookie-feed'
    };
    if (item.mode) {
      assert.ok(card.includes(`data-step="${actionByMode[item.mode]}"`),
        `${item.id} should show its ${actionByMode[item.mode]} control`);
    }
  }
});

test('Grouped item and companion popups contain both cards', () => {
  const testApp = createPrototype();
  const data = testApp.getData();
  const functions = testApp.functions;

  testApp.reset();
  let state = testApp.getState();
  state.location = 'hotel';
  functions.inspectZone('kitchen-counter');
  assert.equal(state.inspectObjects.length, 2);
  assert.equal((functions.renderObjectModal().match(/class="item-detail-v3"/g) || []).length, 2);

  testApp.reset();
  state = testApp.getState();
  state.location = 'market';
  functions.inspectZone('cat-stall');
  assert.equal(state.inspectCompanions.length, 2);
  assert.equal((functions.renderCompanionModal().match(/class="companion-detail-v3"/g) || []).length, 2);

  testApp.reset();
  state = testApp.getState();
  state.location = 'garden';
  functions.inspectZone('sunny-lawn');
  assert.equal(state.inspectCompanions.length, 2);
  assert.equal((functions.renderCompanionModal().match(/class="companion-detail-v3"/g) || []).length, 2);
});

test('All 23 memories trigger, archive, finish their dialogue, and reach the ending', async t => {
  const testApp = createPrototype();
  const data = testApp.getData();
  const completed = [];

  for (const memory of data.MEMORIES) {
    await t.test(memory.id, () => {
      const state = triggerMemory(testApp, memory, completed);
      completed.push(memory.id);
      if (completed.length === data.MEMORIES.length) {
        assert.equal(state.stage, 'ending');
        const { advanceEnding, renderEnding, endingCopy, followupCopy } = testApp.functions;
        const cards = endingCopy().length + followupCopy().length;
        assert.equal(cards, 6);
        for (let i = 0; i < cards - 1; i++) advanceEnding();
        assert.match(renderEnding(), /data-action="finish"/);
        assert.match(renderEnding(), /完/);
      }
    });
  }
});

test('Phainon’s daily schedule hotspot targets the marked wall object', () => {
  const { getData, functions, reset, getState } = createPrototype();
  const data = getData();
  reset();
  getState().location = 'phainonHome';
  const scheduleZone = data.SCENE_ZONES.phainonHome.find(zone => zone.id === 'schedule');
  assert.deepEqual([scheduleZone.x, scheduleZone.y, scheduleZone.w, scheduleZone.h], [91, 44, 10, 22]);
  assert.match(functions.sceneMarkup(), /data-zone="schedule"/);
});
