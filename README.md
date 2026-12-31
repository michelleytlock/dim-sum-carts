# One Summer · 福滿茶樓

A portrait mobile time-management game set in a Hong Kong neighbourhood teahouse. You help Mum through one summer: take tea orders, send the carts, remember the regulars, and close the room before the next sitting.

**Play:** [https://michelleytlock.github.io/dim-sum-carts/](https://michelleytlock.github.io/dim-sum-carts/)

Progress is saved in the browser on that device.

## How to play

Best on a phone held upright. Tap a role, then tap tables in the order you want them served. Each person can hold up to five stops.

- **Server** takes tea, refills pots, fetches noodles from the kitchen, packs takeaway boxes, and clears tables.
- **Cart Auntie** serves har gow, siu mai, and char siu bao from the steamer cart.
- Later levels add a **fried cart**, then a **sweet cart**.
- Carts can serve before tea, but guests get a little less happy.
- Tap **Kitchen** to restock a cart.
- Pause with the button at the top right. The game also pauses if you leave the page.

Tea is chosen only after the server reaches the table: Po lei, Jasmine, or Chrysanthemum.

## Levels

| Level | Title | What changes |
| --- | --- | --- |
| 1 | One Summer | Server and the steamer cart. One full day. |
| 2 | The Usual | Regulars start asking for their usual order. |
| 3 | On the House | Some regulars get a free char siu bao. |
| 4 | Sore Knees | A slower steamer cart, plus a fried cart. |
| 5 | Before Sunrise | Made-to-order noodles from the kitchen. |
| 6 | One More Basket | Offer a happy table one extra basket. |
| 7 | Don’t Waste It | Families wait for leftovers to be packed. |
| 8 | Sweet Cart | Egg tarts and mango pudding on a third cart. |
| 9 | In the Aisle | Guests stop a cart in the aisle until it serves them. |
| 10 | Full House | Wong’s chair is empty in the morning, and rent is due. |

Finish a level to unlock the next one. You can replay unlocked levels from the opening screen.

## Run locally

The game is plain HTML, CSS, and JavaScript. Serve the folder so the browser can load the modules:

```bash
python3 -m http.server 8173
```

Then open [http://127.0.0.1:8173/](http://127.0.0.1:8173/).

To run the level checks:

```bash
node --test tests/levels.test.mjs
```

## Project layout

- `index.html` and `styles.css` — the page
- `config/` — teas, dishes, rules, and the ten levels
- `js/` — game rules, drawing, and the page loop
- `assets/room.svg` — the dining room
- `tests/levels.test.mjs` — automated checks for each level
