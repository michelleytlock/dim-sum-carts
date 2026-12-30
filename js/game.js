import { dishes, rules, teas } from '../config/rules.js';
import { levels, regulars } from '../config/levels.js';

export const KITCHEN = -1;
export const AISLE = -2;
export const currentLevel = g => levels[g.level];
export const cartIds = g => currentLevel(g).carts;
export const rolesOf = g => ['server', ...cartIds(g)];

export function cartOwns(role, i) {
  if (role === 'sweet') return i >= 5;
  if (role === 'fried') return i >= 3 && i < 5;
  return i < 3;
}

const menuOf = level => level.carts.includes('sweet') ? dishes : level.carts.includes('fried') ? dishes.slice(0, 5) : dishes.slice(0, 3);
const stockFor = id => dishes.map((d, i) => cartOwns(id, i) ? d.stock : 0);
const worker = ({ x, y }) => ({ x, y, queue: [], busy: 0 });
const nameOf = p => p.regular ? regulars[p.regular].name : '';
const aisleDishes = role => dishes.map((_, i) => i).filter(i => cartOwns(role, i));

export const needsFood = p => p.order.some(Boolean);
export const giftWaiting = p => p.gift != null && !p.gifted && !needsFood(p);
export const needsNoodle = p => p.noodle && !p.noodleDone;
export const needsBox = p => p.box && !p.packed && p.meal <= 0 && !waitingOn(p);
export const canOffer = (p, role, g) => currentLevel(g).extras && p.served && !p.extraTried &&
  !needsFood(p) && !needsNoodle(p) && !(role === 'steam' && giftWaiting(p));
export const needsCart = (p, id, g) => p.order.some((n, i) => n && cartOwns(id, i)) ||
  (id === 'steam' && giftWaiting(p)) || (g && canOffer(p, id, g));
export const needsServer = (t, g) => t.dirty || t.parties.some(p =>
  !p.served || p.dry || (needsNoodle(p) && (p.carried || p.cook <= 0)) || needsBox(p));
export const teaRequest = g => g.tables[g.pouring]?.parties.find(p => !p.served);

export function openDay(level = 0, hearts = {}) {
  const data = levels[level];
  const g = {
    level, hearts: { ...hearts },
    tables: rules.tables.map(() => ({ parties: [], dirty: 0 })),
    server: worker(rules.staff.server),
    steam: { ...worker(rules.staff.cart), stock: stockFor('steam') },
    role: 'server', pouring: null,
    next: 0, waiting: [], gap: 0, sitting: 0, started: false,
    money: 0, paid: 0, satisfaction: 0, closed: false,
    tray: 0, extras: 0, extraSum: 0, notice: '', noticeTime: 0, effect: null,
    aisle: null, aisleWait: 8,
  };
  data.carts.forEach(id => {
    if (id !== 'steam') g[id] = { ...worker(rules.staff[id]), stock: stockFor(id) };
  });
  admit(g);
  return g;
}

function admit(g) {
  const level = currentLevel(g);
  if (g.next < level.parties.length && g.gap <= 0) {
    const data = level.parties[g.next];
    if (data.sitting !== g.sitting) {
      g.sitting = data.sitting;
      tell(g, level.sittings[g.sitting].greeting, 4);
      g.effect = 'gong';
    }
    g.waiting.push(g.next++);
    g.gap = level.parties[g.next]?.gap ?? 0;
  }
  g.waiting = g.waiting.filter(id => {
    const data = level.parties[id];
    let best = null, score = Infinity;
    g.tables.forEach((t, i) => {
      const free = rules.tables[i].seats - t.dirty - t.parties.reduce((n, p) => n + p.size, 0);
      if (free < data.size || t.parties.length >= rules.maxPartiesPerTable) return;
      const cost = i === data.preferred ? -1 : (t.parties.length ? 10 : 0) + free;
      if (cost < score) { best = t; score = cost; }
    });
    if (!best) return true;
    const order = [...data.order];
    while (order.length < menuOf(level).length) order.push(0);
    best.parties.push({
      ...data, id, order, served: false, dry: false, gifted: false,
      noodleDone: !data.noodle, cook: data.noodle ? rules.noodleCook : 0, carried: false,
      extraTried: false, packed: !data.box, box: Boolean(data.box && level.takeaway),
      happy: 100, bill: data.size * rules.teaCharge, thanks: 0,
    });
    return false;
  });
}

function tell(g, message, seconds = 2.2) {
  g.notice = message;
  g.noticeTime = seconds;
}

function adjust(p, delta) {
  p.happy = Math.min(100, Math.max(0, p.happy + delta));
}

export function enqueue(g, stop) {
  const w = g[g.role];
  if (w.queue.length >= rules.maxStops) return tell(g, 'Five stops already! Let me finish one first.');
  if (w.queue.at(-1) === stop) return;
  if (stop === AISLE) {
    if (!g.aisle) return tell(g, 'No one is waiting in the aisle.');
    if (g.role !== g.aisle.cart) return tell(g, 'That guest is waiting for the other cart.');
  } else if (stop === KITCHEN) {
    if (g.role === 'server') {
      if (!currentLevel(g).noodles) return tell(g, 'Choose a cart to refill at the kitchen.');
    }
  } else {
    const t = g.tables[stop];
    if (g.role === 'server') {
      if (stop === g.pouring) return;
      if (!needsServer(t, g)) {
        return tell(g, t.parties.some(p => needsFood(p) || giftWaiting(p) || canOffer(p, 'steam', g) || canOffer(p, 'fried', g) || canOffer(p, 'sweet', g))
          ? 'Choose a cart to bring their food.'
          : 'No tea, noodles, boxes or clearing needed here.');
      }
    } else if (!t.parties.some(p => needsCart(p, g.role, g))) {
      return tell(g, needsServer(t, g) ? 'Switch to Server for tea, boxes and clearing.' : 'This cart has nothing for that table.');
    }
  }
  w.queue.push(stop);
  g.noticeTime = 0;
}

export function pour(g, tea) {
  const p = teaRequest(g);
  if (!p) return;
  const right = p.tea === tea;
  p.served = true;
  g.started = true;
  adjust(p, right ? (p.usual ? rules.usualBonus : rules.rightTea) : rules.wrongTea);
  if (right) {
    p.thanks = 1.6;
    tell(g, p.usual ? `“That’s it. ${teas[p.tea]}, same as always.”` :
      p.regular ? '“唔該晒! You’re back for the summer?”' : '“唔該! Thank you.”', 1.8);
  } else {
    tell(g, p.usual ? `“The usual is ${teas[p.tea]}.” They’ll drink it anyway.` :
      `“I asked for ${teas[p.tea]}, but this will do.”`);
  }
  g.effect = 'pour';
  if (!teaRequest(g)) {
    g.pouring = null;
    g.server.busy = rules.serviceSeconds;
  }
}

function serverVisit(g, stop) {
  const t = g.tables[stop];
  if (t.dirty) {
    t.dirty = 0;
    g.effect = 'clean';
  }
  for (const p of t.parties) {
    if (p.dry) {
      p.dry = false;
      p.pot = currentLevel(g).parties[p.id].pot;
      p.thanks = 1.6;
      adjust(p, rules.refill);
      g.effect = 'pour';
    }
    if (p.carried && needsNoodle(p)) {
      p.carried = false;
      p.noodleDone = true;
      g.tray--;
      p.bill += Math.round(rules.noodlePrice * currentLevel(g).sittings[p.sitting].rate);
      g.effect = 'stamp';
    }
    if (needsBox(p)) {
      p.packed = true;
      g.effect = 'stamp';
      tell(g, 'Leftovers packed. They can take the box home.');
    }
  }
  if (t.parties.some(p => !p.served)) g.pouring = stop;
}

function pickup(g) {
  let n = 0;
  for (const p of g.tables.flatMap(t => t.parties)) {
    if (g.tray >= rules.trayHold) break;
    if (!needsNoodle(p) || p.cook > 0 || p.carried) continue;
    p.carried = true;
    g.tray++;
    n++;
  }
  return n ? `Tray: ${g.tray} noodle${g.tray > 1 ? 's' : ''}.` : g.tray ? 'Tray is full.' : 'Nothing ready yet.';
}

function offerExtra(g, role, table) {
  const w = g[role];
  const p = table.parties.find(party => canOffer(party, role, g));
  if (!p) return false;
  const dish = dishes.findIndex((_, i) => cartOwns(role, i) && w.stock[i] > 0);
  if (dish < 0) {
    tell(g, 'Short a basket. Send this cart to Kitchen, then back here.');
    return true;
  }
  p.extraTried = true;
  if (p.happy >= rules.extraHappy) {
    w.stock[dish]--;
    const price = Math.round(dishes[dish].price * currentLevel(g).sittings[p.sitting].rate);
    p.bill += price;
    g.extras++;
    g.extraSum += price;
    adjust(p, rules.extraYes);
    tell(g, `Sold them an extra ${dishes[dish].name.toLowerCase()}!`);
    g.effect = 'stamp';
  } else {
    adjust(p, rules.extraNo);
    tell(g, '“No, thank you.” They’re a bit annoyed.');
  }
  return true;
}

function serveAisle(g, role) {
  const guest = g.aisle;
  if (!guest || guest.cart !== role) return;
  const w = g[role];
  if (!w.stock[guest.dish]) {
    tell(g, `Need more ${dishes[guest.dish].name.toLowerCase()}. Send this cart to Kitchen.`);
    return;
  }
  w.stock[guest.dish]--;
  const price = Math.round(dishes[guest.dish].price * currentLevel(g).sittings[g.sitting].rate);
  g.money += price;
  g.extras++;
  g.extraSum += price;
  g.aisle = null;
  g.aisleWait = rules.aisleGap;
  tell(g, `Sold ${dishes[guest.dish].name.toLowerCase()} in the aisle.`);
  g.effect = 'stamp';
}

function cartVisit(g, role, stop) {
  const w = g[role];
  if (stop === KITCHEN) {
    w.stock = stockFor(role);
    g.effect = 'stock';
    return;
  }
  if (stop === AISLE) return serveAisle(g, role);
  let early = false, gifted = false, servedOrder = false;
  const rate = i => currentLevel(g).sittings[i].rate;
  for (const p of g.tables[stop].parties) {
    let served = false;
    p.order.forEach((wanted, i) => {
      const count = Math.min(wanted, w.stock[i] || 0);
      if (!count) return;
      served = true;
      servedOrder = true;
      w.stock[i] -= count;
      p.order[i] -= count;
      p.bill += count * Math.round(dishes[i].price * rate(p.sitting));
    });
    if (served) {
      g.effect = 'stamp';
      if (!p.served) {
        adjust(p, rules.foodFirst);
        early = true;
      }
    }
    if (role === 'steam' && giftWaiting(p) && w.stock[p.gift]) {
      w.stock[p.gift]--;
      p.gifted = true;
      gifted = true;
      adjust(p, rules.giftHeart);
      if (p.regular) g.hearts[p.regular] = (g.hearts[p.regular] || 0) + 1;
      g.effect = 'stamp';
    }
  }
  const t = g.tables[stop];
  if (t.parties.some(p => p.order.some((n, i) => n && cartOwns(role, i)) || (role === 'steam' && giftWaiting(p) && !p.gifted))) {
    tell(g, 'Short a basket. Send this cart to Kitchen, then back here.');
  } else if (gifted) tell(g, '“On the house? Mum remembered us.”');
  else if (early) tell(g, '“Smells lovely! Could we have our tea too?”');
  else if (!servedOrder) offerExtra(g, role, t);
}

function speedOf(g, role) {
  const base = rules.staff[role === 'steam' ? 'cart' : role].speed;
  return role === 'steam' && currentLevel(g).slowSteam ? base * 0.72 : base;
}

function blocked(g, role) {
  return role !== 'server' && g.aisle?.cart === role;
}

function move(g, role, dt) {
  const w = g[role];
  if (!w) return;
  w.busy = Math.max(0, w.busy - dt);
  if (w.busy || !w.queue.length || (role === 'server' && g.pouring !== null)) return;
  if (blocked(g, role) && w.queue[0] !== AISLE && w.queue[0] !== KITCHEN) return;
  const stop = w.queue[0];
  const [x, y] = stop === KITCHEN ? rules.kitchen : stop === AISLE ? rules.aisleStop : [rules.tables[stop].x, rules.tables[stop].y];
  const side = stop === AISLE ? 0 : Math.sign(x - rules.aisle);
  const lane = role === 'server' ? -rules.passingSpace : rules.passingSpace * (role === 'fried' ? 1.6 : role === 'sweet' ? 2.1 : 1);
  const targetX = rules.aisle + (side ? side * rules.reach : lane);
  const dx = (Math.abs(y - w.y) > 4 ? rules.aisle + lane : targetX) - w.x;
  const dy = y - w.y;
  const distance = Math.hypot(dx, dy);
  const step = dt * speedOf(g, role);
  if (distance > step) {
    w.x += dx * step / distance;
    w.y += dy * step / distance;
    return;
  }
  w.x = targetX;
  w.y = y;
  w.queue.shift();
  w.busy = rules.serviceSeconds;
  if (role === 'server') {
    if (stop === KITCHEN) tell(g, pickup(g));
    else serverVisit(g, stop);
  } else cartVisit(g, role, stop);
}

function waitingOn(p) {
  return !p.served || p.dry || needsFood(p) || needsNoodle(p);
}

function dine(g, t, p, dt) {
  p.thanks = Math.max(0, p.thanks - dt);
  if (p.noodle && !p.noodleDone) p.cook = Math.max(0, p.cook - dt);
  if (waitingOn(p)) {
    const drain = rules.patiencePerSecond * currentLevel(g).sittings[p.sitting].drain * (p.patience ?? 1);
    if (g.started) adjust(p, -dt * drain);
    return true;
  }
  if (p.meal > 0) {
    p.meal -= dt;
    p.pot -= dt;
    if (p.meal > 0) {
      p.dry = p.pot <= 0;
      return true;
    }
  }
  if (needsBox(p)) {
    const drain = rules.patiencePerSecond * currentLevel(g).sittings[p.sitting].drain * (p.patience ?? 1);
    if (g.started) adjust(p, -dt * drain);
    p.boxWait = (p.boxWait || 0) + dt;
    return true;
  }
  if (p.gift != null && !p.gifted) adjust(p, rules.missedGift);
  if (p.box && p.boxWait > 10) adjust(p, rules.missedBox);
  const total = p.bill + Math.round(p.happy / rules.timingBonusDivisor);
  g.money += total;
  g.satisfaction += p.happy;
  g.paid++;
  t.dirty += p.size;
  tell(g, `HK$${total} in the till. Tap the table with Server to clear up.`);
  g.effect = 'paid';
  return false;
}

function spawnAisle(g) {
  const carts = cartIds(g);
  const cart = carts[(g.paid + g.next) % carts.length];
  const choices = aisleDishes(cart);
  g.aisle = {
    cart, dish: choices[(g.next + g.paid) % choices.length],
    look: `guest${(g.next + 1) % 6}`, left: rules.aisleWait,
  };
  tell(g, `Someone stopped the ${cart === 'steam' ? 'steamer' : cart} cart in the aisle.`);
}

function tickAisle(g, dt) {
  const level = currentLevel(g);
  if (!level.aisle || !g.started) return;
  if (g.aisle) {
    g.aisle.left -= dt;
    if (g.aisle.left <= 0) {
      tell(g, 'They got tired of waiting and sat back down.');
      g.aisle = null;
      g.aisleWait = rules.aisleGap;
    }
    return;
  }
  g.aisleWait -= dt;
  if (g.aisleWait <= 0 && g.paid < level.parties.length) spawnAisle(g);
}

export function tick(g, dt) {
  if (g.closed) return;
  const level = currentLevel(g);
  g.noticeTime = Math.max(0, g.noticeTime - dt);
  if (g.started) g.gap -= dt;
  if (g.waiting.length || (g.next < level.parties.length && g.gap <= 0)) admit(g);
  tickAisle(g, dt);
  rolesOf(g).forEach(role => move(g, role, dt));
  for (const t of g.tables) t.parties = t.parties.filter(p => dine(g, t, p, dt));
  g.closed = g.paid === level.parties.length && g.tables.every(t => !t.dirty) && !g.aisle;
}

export function results(g) {
  const happiness = Math.floor(g.satisfaction / g.paid);
  return { happiness, stars: 1 + rules.starThresholds.filter(n => happiness >= n).length };
}

export { nameOf, teas, dishes, regulars };
