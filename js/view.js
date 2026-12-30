import { rules, dishes, teas } from '../config/rules.js';
import { levels, regulars } from '../config/levels.js';
import {
  AISLE, KITCHEN, canOffer, cartIds, cartOwns, currentLevel, giftWaiting, needsBox, needsCart, needsFood, needsNoodle,
  needsServer, results, rolesOf, teaRequest,
} from './game.js';
import { definitions, icon, portrait, staff, tableArt } from './art.js';

export const el = id => document.getElementById(id);
const tables = [];
const looks = { server: 'server', steam: 'auntie', fried: 'helper', sweet: 'sweetie' };
const roleName = (role, count) => role === 'steam' ? (count > 2 ? 'Fong' : 'Cart Auntie') :
  role === 'fried' ? 'Fried' : role === 'sweet' ? 'Sweet' : 'Server';

function update(node, markup) {
  if (node.contentKey === markup) return;
  node.contentKey = markup;
  node.innerHTML = markup;
}

export function setUp() {
  document.body.insertAdjacentHTML('afterbegin', definitions());
  el('host').innerHTML = el('mum').innerHTML = portrait('mum');
  el('choices').innerHTML = teas.map((tea, i) => `<button data-tea="${i}">${tea}</button>`).join('');
  rules.tables.forEach(({x, y}, i) => {
    const button = document.createElement('button');
    button.className = 'table';
    button.dataset.stop = i;
    button.style.left = `calc(${x}% - 22%)`;
    button.style.top = `calc(${y}% - 18%)`;
    button.innerHTML = `<span class="scene"></span><b>${i+1}</b><span class="orders"></span><span class="markers"></span>`;
    el('tables').append(button);
    tables.push(button);
  });
  const aisle = document.createElement('button');
  aisle.id = 'aisle';
  aisle.dataset.stop = AISLE;
  aisle.hidden = true;
  aisle.innerHTML = `<span class="scene"></span><span class="orders"></span><span class="markers"></span>`;
  el('floor').append(aisle);
}

export function setStaff(g) {
  const roles = rolesOf(g);
  el('roles').dataset.count = roles.length;
  el('roles').innerHTML = roles.map(role => `
    <button id="choose-${role}" class="${role === 'server' ? 'server' : 'cart'} ${role}" aria-label="${roleName(role, roles.length)}">
      <span class="role"><span class="portrait">${portrait(looks[role])}</span>${roleName(role, roles.length)}</span>
      <span class="route"></span>
    </button>`).join('');
  el('floor').querySelectorAll('.actor').forEach(n => n.remove());
  roles.forEach(role => {
    const actor = document.createElement('div');
    actor.id = role;
    actor.className = 'actor';
    actor.innerHTML = staff(role);
    el('floor').append(actor);
  });
}

function marker(g, stop) {
  return rolesOf(g).map(role => g[role].queue.map((target, i) =>
    target === stop ? `<i class="${role === 'server' ? 'server' : 'cart'}">${i+1}</i>` : '').join('')).join('');
}

function who(p) {
  return p.regular ? regulars[p.regular].name : '';
}

function ticket(g, p) {
  const hidden = p.usual;
  const baskets = hidden ? '' : p.order.map((n, i) => n ? `${icon('food' + i)}${n > 1 ? `×${n}` : ''}` : '').join('');
  const noodleState = !needsNoodle(p) ? '' : p.carried ? 'tray' : p.cook > 0 ? 'cook' : 'ready';
  const noodle = noodleState ? `${icon('noodle')}<span class="noodle ${noodleState}">${
    noodleState === 'tray' ? 'On tray' : noodleState === 'cook' ? 'Noodles' : 'Ready'}</span>` : '';
  const gift = giftWaiting(p) ? `${icon('food2')}free` : p.gifted ? '♥' : '';
  const hearts = p.regular && g.hearts[p.regular] ? '♥'.repeat(Math.min(3, g.hearts[p.regular])) : '';
  const box = needsBox(p) ? `${icon('box')}Box` : p.packed && p.box ? 'Packed' : '';
  const offer = currentLevel(g).extras && !needsFood(p) && !needsNoodle(p) && p.served && !p.extraTried && !giftWaiting(p)
    ? 'Offer?' : '';
  const name = p.regular ? `<span class="who ${p.regular}">${p.regular === 'wong' ? 'Wong' : 'Lam'}</span>` : '';
  const label = !p.served ? (hidden ? 'The usual' : teas[p.tea]) : p.dry ? 'Refill' : '';
  const extra = [noodle, gift, box, offer, hearts].filter(Boolean).join(' ');
  const mood = p.happy > 55 ? '#3d9569' : p.happy > 28 ? '#dc9035' : '#d14a2d';
  if (!label && !baskets && !extra && !name) {
    return `<span class="order eating">${p.thanks ? '唔該!  Thank you' : 'Eating'}</span>`;
  }
  const wide = label && baskets && (label.length > 8 || p.order.filter(Boolean).length >= 3);
  return `<span class="order ${noodleState === 'ready' || needsBox(p) ? 'ready' : ''}">
    ${name}${label ? `<span class="label ${wide ? 'wide' : ''}">${label}</span>` : ''}${baskets}
    ${extra ? `<span class="label noodle-line">${extra}</span>` : ''}
    <em style="--mood:${mood};width:${Math.ceil(p.happy)}%"></em></span>`;
}

function drawTable(g, t, i) {
  const node = tables[i];
  const scene = node.querySelector('.scene');
  const wongHere = g.tables.some(table => table.parties.some(p => p.regular === 'wong'));
  const emptyTable = g.tables.findIndex(table => !table.parties.length);
  const emptyChair = Boolean(currentLevel(g).emptyChair && g.sitting === 0 && !wongHere && i === emptyTable);
  const key = [t.dirty, emptyChair, ...t.parties.map(p =>
    `${p.id}:${p.served}:${p.dry}:${p.thanks > 0}:${p.order}:${p.gifted}:${p.noodleDone}:${p.carried}:${p.cook > 0}:${p.packed}:${p.meal <= 0}:${p.extraTried}`)].join(',');
  if (scene.artKey !== key) {
    scene.artKey = key;
    const baskets = dishes.flatMap((_, j) =>
      t.parties.some(p => p.order[j] < currentLevel(g).parties[p.id].order[j]) ? [j] : []);
    scene.innerHTML = tableArt(rules.tables[i].seats, {
      ...t, baskets, noodles: t.parties.some(p => p.noodleDone), emptyChair,
    });
    const details = t.parties.map(p => [
      who(p) || `Party of ${p.size}`,
      !p.served ? (p.usual ? 'the usual' : teas[p.tea]) : p.dry ? 'refill' : '',
      ...(p.usual ? [] : p.order.map((n,j) => n ? `${n} ${dishes[j].name}` : '')),
      needsNoodle(p) ? (p.carried ? 'noodles on tray' : p.cook > 0 ? 'noodles cooking' : 'noodles ready') : '',
      giftWaiting(p) ? 'free bao' : '',
      needsBox(p) ? 'takeaway box' : '',
    ].filter(Boolean).join(', '));
    node.setAttribute('aria-label', [`Table ${i+1}`, emptyChair ? 'Wong’s empty chair' : '', ...details, t.dirty ? 'Clear' : ''].filter(Boolean).join('. '));
  }
  update(node.querySelector('.orders'), t.parties.map(p => ticket(g, p)).join('') +
    (t.dirty ? '<span class="order dirty">Clear dishes</span>' : ''));
  update(node.querySelector('.markers'), marker(g,i));
}

function drawAisle(g) {
  const node = el('aisle');
  const guest = g.aisle;
  node.hidden = !guest;
  if (!guest) return;
  const scene = node.querySelector('.scene');
  const key = `${guest.look}:${guest.dish}:${guest.cart}`;
  if (scene.artKey !== key) {
    scene.artKey = key;
    scene.innerHTML = portrait(guest.look);
  }
  node.setAttribute('aria-label', `Aisle guest wants ${dishes[guest.dish].name}`);
  update(node.querySelector('.orders'), `<span class="order ready">${icon('food' + guest.dish)}Aisle</span>`);
  update(node.querySelector('.markers'), marker(g, AISLE));
}

function guidance(g) {
  const level = currentLevel(g);
  if (g.noticeTime > 0) return g.notice;
  if (!g.started) {
    if (g.server.queue.length) return 'You can switch while the server walks.';
    return g.role === 'server' ? level.sittings[0].greeting : 'Tap table 1 to bring the first baskets.';
  }
  if (g.aisle) {
    const cart = g.aisle.cart === 'steam' ? 'steamer' : g.aisle.cart;
    return `A guest stopped the ${cart} cart. Choose that cart and tap the aisle.`;
  }
  const parties = g.tables.flatMap(t => t.parties);
  const dry = g.tables.findIndex(t => t.parties.some(p => p.dry));
  if (dry !== -1) return `Lid up at table ${dry+1}! Tap it with Server to refill the pot.`;
  if (level.noodles) {
    const ready = parties.find(p => needsNoodle(p) && p.cook <= 0 && !p.carried);
    if (ready && g.tray < rules.trayHold) {
      const table = g.tables.findIndex(t => t.parties.includes(ready));
      return `Table ${table + 1} noodles are ready. Send Server to Kitchen, then that table.`;
    }
    if (g.tray) return 'Deliver the noodles on the tray. Tap the table with Server.';
  }
  const box = g.tables.findIndex(t => t.parties.some(needsBox));
  if (box !== -1) return `Table ${box+1} wants a takeaway box. Tap it with Server.`;
  if (g.waiting.length && g.tables.some(t => t.dirty)) return 'Guests are waiting. Send Server to clear the dishes.';
  const gift = g.tables.findIndex(t => t.parties.some(giftWaiting));
  if (gift !== -1 && level.gifts) return `Mum said a free bao for table ${gift+1}. Tap it with the steamer cart.`;
  const carts = cartIds(g);
  for (const id of carts) {
    const hungry = g.tables.find(t => t.parties.some(p => needsCart(p, id, g) && needsFood(p)));
    if (!hungry) continue;
    const short = hungry.parties.find(p => p.order.some((n, i) => n > (g[id].stock[i] || 0)));
    if (short && !g[id].queue.includes(KITCHEN)) {
      const i = short.order.findIndex((n,j) => n > (g[id].stock[j] || 0));
      return `Need more ${dishes[i].name.toLowerCase()}. Choose that cart and tap Kitchen.`;
    }
  }
  if (parties.some(needsFood) && carts.every(id => !g[id].queue.length)) {
    return g.role === 'server' ? 'Switch to a cart. Tap a table to serve its food.' : 'Tap their table for the food on this cart.';
  }
  if (level.extras) {
    const offer = g.tables.findIndex(t => t.parties.some(p => carts.some(id => canOffer(p, id, g))));
    if (offer !== -1) return `Table ${offer+1} might take one more basket. Tap it with a cart if they look happy.`;
  }
  if (g.tables.some(t => needsServer(t, g)) && !g.server.queue.length) {
    return g.tables.some(t => t.dirty) ? 'Use Server to clear dishes. I’ll take care of the till.' : 'Use Server to take tea orders at the tables.';
  }
  if (g.waiting.length) return 'A big family’s waiting for enough seats. I’ll keep them company.';
  if (g.paid >= level.parties.length - 1) return 'Last table of the day. We’ll close up once the dishes are cleared.';
  return 'Tap several stops in order. Everyone keeps working when you switch.';
}

export function position(g) {
  const roles = rolesOf(g);
  roles.forEach((role, n) => {
    const w = g[role];
    const actor = el(role);
    if (!actor) return;
    actor.style.left = w.x + (n - (roles.length - 1) / 2) * 3 + '%';
    actor.style.top = w.y + '%';
    actor.classList.toggle('walking', Boolean(!w.busy && w.queue.length && !(role === 'server' && teaRequest(g)) && !(g.aisle?.cart === role)));
    actor.classList.toggle('selected', g.role === role);
    actor.classList.toggle('blocked', g.aisle?.cart === role);
  });
}

export function draw(g) {
  const level = currentLevel(g);
  el('floor').dataset.sitting = g.sitting;
  update(el('sitting'), icon('sun') + level.sittings[g.sitting].name);
  update(el('paid'), icon('people') + `${g.paid}/${level.parties.length}`);
  update(el('money'), icon('coin') + `HK$${g.money}`);
  g.tables.forEach((t, i) => drawTable(g,t,i));
  update(el('kitchen').querySelector('.markers'), marker(g,KITCHEN));
  drawAisle(g);
  el('waiting').hidden = !g.waiting.length;
  update(el('waiting'), `Waiting: ${g.waiting.map(id => level.parties[id].size).join(' + ')}`);
  rolesOf(g).forEach(role => {
    const w = g[role];
    const button = el(`choose-${role}`);
    if (!button) return;
    button.setAttribute('aria-pressed', g.role === role);
    const route = w.queue.map(stop => stop === KITCHEN ? 'K' : stop === AISLE ? 'A' : stop+1).join(' › ');
    const stock = role === 'server' ? '' : w.stock.map((n,i) => n || dishes[i].stock && cartOwns(role, i)
      ? `<span class="stock ${n ? '' : 'empty'}">${icon(`food${i}`)}${n}</span>` : '').join('');
    const idle = role === 'server' ? (teaRequest(g) ? 'Choose tea' : g.tray ? `Tray ${g.tray}` : 'Tea & clearing') : stock;
    update(button.querySelector('.route'), role === 'server' ? (route || idle) : stock + (route ? `<span>${route}</span>` : ''));
  });
  const p = teaRequest(g);
  el('tea').hidden = !p;
  el('guidance').hidden = Boolean(p);
  if (p) {
    const table = `Table ${g.pouring + 1}`;
    const request = p.usual ? '“The usual.”' : `“${teas[p.tea]}, please.”`;
    update(el('request'), `${who(p) || table}: ${request}`);
  } else update(el('tip'), guidance(g));
  position(g);
}

export function overlay(mode, g, meta) {
  el('game').className = mode;
  el('veil').hidden = mode === 'playing';
  document.querySelectorAll('header, #floor, footer').forEach(n => n.inert = mode !== 'playing');
  if (mode === 'playing') return;
  el('sound').hidden = mode !== 'paused';
  el('levels').hidden = mode === 'paused' || meta.unlocked < 2;
  el('levels').innerHTML = levels.map((level, i) =>
    i < meta.unlocked ? `<button data-level="${i}" ${i === meta.level ? 'aria-pressed="true"' : ''}>${i+1}</button>` : '').join('');
  const level = levels[meta.level];
  let title, story, action;
  if (mode === 'opening') {
    title = level.title;
    story = level.intro;
    action = 'Open for tea';
    el('eyebrow').textContent = `Level ${meta.level + 1}`;
    tables.forEach((node,i) => {
      const scene = node.querySelector('.scene');
      scene.artKey = null;
      scene.innerHTML = tableArt(rules.tables[i].seats, {
        baskets: i === 0 ? [0,2] : [1,0],
        parties: [{ id:i, size: i ? 2 : 1, regular: i ? '' : 'wong', served:true, order:[0,0,0] }],
      });
    });
    position({
      level: meta.level, role: 'server', pouring: null, tray: 0, aisle: null,
      server:{x:32,y:65,queue:[]}, steam:{x:67,y:65,queue:[]},
      fried: levels[meta.level].carts.includes('fried') ? {x:50,y:78,queue:[]} : null,
      sweet: levels[meta.level].carts.includes('sweet') ? {x:58,y:72,queue:[]} : null,
    });
  } else if (mode === 'paused') {
    title = 'Tea break';
    story = 'Your tables and queues will be right here when you’re ready.';
    action = 'Resume';
    el('eyebrow').textContent = `Level ${meta.level + 1}`;
  } else {
    const { stars, happiness } = results(g);
    const extras = g.extras ? ` · ${g.extras} extras` : '';
    const rent = level.rent ? `<br>Rent HK$${level.rent}: ${g.money >= level.rent ? 'covered' : `short by HK$${level.rent - g.money}`}` : '';
    title = 'Shutters down';
    story = `<strong>${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</strong>
      ${g.paid} parties · HK$${g.money}${extras} · ${happiness}% happy${rent}<br><br>${level.close}`;
    action = meta.level < levels.length - 1 ? 'Next level' : 'Play again';
    el('eyebrow').textContent = `Level ${meta.level + 1}`;
  }
  el('title').textContent = title;
  el('story').innerHTML = story;
  el('go').innerHTML = icon('pot') + action;
}
