export const teas = ['Po lei', 'Jasmine', 'Chrysanthemum'];
export const dishes = [
  { name: 'Har gow', price: 33, stock: 2, plate: false },
  { name: 'Siu mai', price: 29, stock: 2, plate: false },
  { name: 'Char siu bao', price: 24, stock: 2, plate: false },
  { name: 'Spring roll', price: 29, stock: 2, plate: true },
  { name: 'Turnip cake', price: 24, stock: 2, plate: true },
  { name: 'Egg tart', price: 24, stock: 2, plate: true },
  { name: 'Mango pudding', price: 24, stock: 2, plate: true },
];

export const rules = {
  maxStops: 5,
  kitchen: [50, 37],
  aisleStop: [50, 62],
  tables: [
    { seats: 2, x: 23, y: 43 },
    { seats: 4, x: 77, y: 43 },
    { seats: 6, x: 23, y: 81 },
    { seats: 4, x: 77, y: 81 },
  ],
  aisle: 50, reach: 8, passingSpace: 5,
  staff: {
    server: { x: 44, y: 62, speed: 36 },
    cart: { x: 55, y: 37, speed: 25 },
    fried: { x: 38, y: 48, speed: 25 },
    sweet: { x: 62, y: 54, speed: 25 },
  },
  serviceSeconds: 0.85,
  teaCharge: 16,
  noodlePrice: 48,
  noodleCook: 7,
  trayHold: 2,
  patiencePerSecond: 1.5,
  wrongTea: -8, rightTea: 5, foodFirst: -3, refill: 4, usualBonus: 6,
  giftHeart: 8, missedGift: -4,
  extraHappy: 48, extraYes: 4, extraNo: -8,
  missedBox: -5,
  aisleWait: 16, aisleGap: 18,
  timingBonusDivisor: 10,
  starThresholds: [35, 55],
  maxPartiesPerTable: 2,
};
