import test from 'node:test';
import assert from 'node:assert/strict';
import { rules } from '../config/rules.js';
import { levels } from '../config/levels.js';
import {
  AISLE, KITCHEN, canOffer, enqueue, giftWaiting, needsBox, needsCart, needsFood, needsNoodle, needsServer,
  openDay, pour, results, teaRequest, tick,
} from '../js/game.js';

function advance(g, seconds) {
  for (let i = 0; i < seconds * 20; i++) tick(g, .05);
}

function serve(g, level = levels[g.level]) {
  for (let i = 0; i < 16000 && !g.closed; i++) {
    if (teaRequest(g)) pour(g, teaRequest(g).tea);
    if (g.aisle) {
      const cart = g[g.aisle.cart];
      if (!cart.stock[g.aisle.dish] && !cart.queue.includes(KITCHEN) && cart.queue.length < rules.maxStops) {
        g.role = g.aisle.cart;
        enqueue(g, KITCHEN);
      }
      if (!cart.queue.includes(AISLE) && cart.queue.length < rules.maxStops) {
        g.role = g.aisle.cart;
        enqueue(g, AISLE);
      }
    }
    if (level.noodles && g.tray < rules.trayHold &&
      g.tables.some(t => t.parties.some(p => needsNoodle(p) && p.cook <= 0 && !p.carried)) &&
      !g.server.queue.includes(KITCHEN) && g.server.queue.length < rules.maxStops) {
      g.role = 'server';
      enqueue(g, KITCHEN);
    }
    for (const role of ['server', ...level.carts]) {
      if (!g[role] || g[role].queue.length) continue;
      g.role = role;
      const n = g.tables.findIndex(t => role === 'server'
        ? needsServer(t, g)
        : t.parties.some(p => needsCart(p, role, g) && (needsFood(p) || giftWaiting(p) || role === 'steam' && giftWaiting(p))));
      if (n < 0) continue;
      if (role !== 'server' && g.tables[n].parties.some(p =>
        p.order.some((v, j) => v > (g[role].stock[j] || 0)) || (giftWaiting(p) && role === 'steam' && !g[role].stock[p.gift]))) {
        enqueue(g, KITCHEN);
      }
      enqueue(g, n);
    }
    tick(g, .05);
  }
  return g;
}

test('level 1 tea waits for arrival and Auntie keeps working through the tea prompt', () => {
  let g = openDay(0);
  enqueue(g, 0);
  pour(g, 0);
  assert.equal(g.tables[0].parties[0].served, false);
  g.role = 'steam';
  enqueue(g, 0);
  advance(g, .7);
  assert.equal(teaRequest(g).regular, 'wong');
  g = JSON.parse(JSON.stringify(g));
  advance(g, 1);
  assert.deepEqual(g.steam.stock.slice(0, 3), [1, 2, 1]);
  pour(g, 1);
  assert.equal(g.pouring, null);
});

test('five stops per role and no automatic restocking', () => {
  const g = openDay(0);
  enqueue(g, 0);
  g.role = 'steam';
  for (const stop of [0, 0, KITCHEN, 0, KITCHEN, 0, KITCHEN]) enqueue(g, stop);
  assert.deepEqual(g.server.queue, [0]);
  assert.deepEqual(g.steam.queue, [0, KITCHEN, 0, KITCHEN, 0]);
  advance(g, 10);
  assert.deepEqual(g.steam.stock.slice(0, 3), [2, 2, 2]);
});

test('usual orders hide the tea name until the player remembers it', () => {
  const g = openDay(1);
  const wong = levels[1].parties.findIndex(p => p.usual);
  assert.ok(wong > 0);
  g.next = wong;
  g.gap = 0;
  g.waiting = [];
  g.tables.forEach(t => { t.parties = []; t.dirty = 0; });
  advance(g, .1);
  const party = g.tables.flatMap(t => t.parties)[0];
  assert.equal(party.usual, true);
  g.role = 'server';
  const table = g.tables.findIndex(t => t.parties.includes(party));
  enqueue(g, table);
  advance(g, 4);
  assert.equal(teaRequest(g).usual, true);
  pour(g, 1);
  assert.ok(party.happy < 100);
});

test('a free bao is optional for leaving, but earns a heart', () => {
  const g = openDay(2);
  g.role = 'server';
  enqueue(g, 0);
  advance(g, 2);
  pour(g, 0);
  g.role = 'steam';
  enqueue(g, 0);
  advance(g, 3);
  assert.equal(g.tables[0].parties[0].gifted, true);
  assert.equal(g.hearts.wong, 1);
});

test('the fried cart only serves fried plates', () => {
  const g = openDay(3);
  const party = g.tables[0].parties[0];
  party.order = [0, 0, 0, 1, 0];
  g.role = 'steam';
  enqueue(g, 0);
  assert.equal(g.steam.queue.length, 0);
  g.role = 'fried';
  enqueue(g, 0);
  advance(g, 3);
  assert.equal(party.order[3], 0);
  assert.equal(g.fried.stock[3], 1);
});

test('server collects ready noodles at the kitchen and delivers them', () => {
  const g = openDay(4);
  advance(g, rules.noodleCook + .2);
  g.role = 'server';
  enqueue(g, 0);
  advance(g, 2);
  pour(g, 0);
  enqueue(g, KITCHEN);
  enqueue(g, 0);
  advance(g, 6);
  assert.equal(g.tables[0].parties[0].noodleDone, true);
  assert.equal(g.tray, 0);
});

test('a happy table can buy one extra basket', () => {
  const g = openDay(5);
  const party = g.tables[0].parties[0];
  g.role = 'server';
  enqueue(g, 0);
  advance(g, 2);
  pour(g, 0);
  g.role = 'steam';
  enqueue(g, 0);
  advance(g, 3);
  enqueue(g, 0);
  advance(g, 3);
  party.order = party.order.map(() => 0);
  party.noodleDone = true;
  party.gifted = true;
  party.served = true;
  party.happy = 80;
  party.extraTried = false;
  assert.equal(canOffer(party, 'steam', g), true);
  const before = g.extras;
  g.role = 'steam';
  enqueue(g, 0);
  advance(g, 3);
  assert.equal(party.extraTried, true);
  assert.ok(g.extras > before);
});

test('families wait for a takeaway box before they leave', () => {
  const g = openDay(6);
  const family = levels[6].parties.findIndex(p => p.box);
  g.next = family;
  g.gap = 0;
  g.waiting = [];
  g.tables.forEach(t => { t.parties = []; t.dirty = 0; });
  advance(g, .1);
  const party = g.tables.flatMap(t => t.parties)[0];
  party.served = true;
  party.order = party.order.map(() => 0);
  party.noodleDone = true;
  party.meal = 0;
  party.happy = 80;
  advance(g, .2);
  assert.equal(needsBox(party), true);
  assert.equal(g.paid, 0);
  g.role = 'server';
  const table = g.tables.findIndex(t => t.parties.includes(party));
  enqueue(g, table);
  advance(g, 3);
  assert.equal(party.packed, true);
  assert.equal(g.paid, 1);
});

test('the sweet cart only serves desserts', () => {
  const g = openDay(7);
  const party = g.tables.flatMap(t => t.parties)[0];
  party.order = [0, 0, 0, 0, 0, 1, 0];
  g.role = 'steam';
  enqueue(g, 0);
  assert.equal(g.steam.queue.length, 0);
  g.role = 'sweet';
  enqueue(g, 0);
  advance(g, 4);
  assert.equal(party.order[5], 0);
  assert.equal(g.sweet.stock[5], 1);
});

test('an aisle guest stops a cart until that cart serves them', () => {
  const g = openDay(8);
  g.started = true;
  g.aisleWait = 0;
  advance(g, .1);
  assert.ok(g.aisle);
  const cart = g.aisle.cart;
  g.role = cart;
  enqueue(g, 0);
  const before = g[cart].x;
  advance(g, 1);
  assert.equal(g[cart].x, before);
  g.role = cart;
  if (!g[cart].stock[g.aisle.dish]) {
    enqueue(g, KITCHEN);
    advance(g, 4);
  }
  enqueue(g, AISLE);
  advance(g, 5);
  assert.equal(g.aisle, null);
});

test('every level can finish service, sharing and clean-up', () => {
  levels.forEach((level, i) => {
    const g = serve(openDay(i), level);
    assert.equal(g.closed, true, level.title);
    assert.equal(g.paid, level.parties.length, level.title);
    assert.ok(g.money > 0, level.title);
    assert.ok(results(g).stars >= 1, level.title);
  });
});
