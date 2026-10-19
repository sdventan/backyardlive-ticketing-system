// Tests for backend/backend.js
// Run with: node backend/test-backend.js

const test = require("node:test");
const assert = require("node:assert");

const {
  checkEventOnSale,
  checkTicketQuantity,
  calculateOrderTotal,
  processTicketOrder
} = require("./backend.js");

// Fixed "current time" so the tests give the same result every day
const now = new Date("2026-10-18T12:00:00");

// Builds a sample event with 5 performers and full stock
function makeEvent(mainArtists, changes = {}) {
  const sideArtists = ["Paseo", "18 Mins", "Zest-o", "Halina"].slice(0, 5 - mainArtists.length);

  return {
    name: "Sample Event",
    dateTime: "2026-11-07T19:00",
    mainArtists: mainArtists,
    sideArtists: sideArtists,
    stock: { general: 100, premium: 50, vip: 20 },
    ...changes
  };
}

const standardEvent = makeEvent(["Dionela"]);
const headlinerEvent = makeEvent(["Zack Tabudlo", "Dionela", "Adie"]);

// ---- Valid ----

test("T1 valid: 2 General tickets at a 1-main-artist event", () => {
  const result = processTicketOrder({ event: standardEvent, ticketType: "general", quantity: 2 }, now);
  assert.deepStrictEqual(result, {
    ok: true,
    message: "Order accepted: 2 general ticket(s) for ₱400.",
    priceTier: "standard",
    unitPrice: 200,
    total: 400
  });
});

test("T2 valid: 4 VIP tickets at a 3-main-artist event", () => {
  const result = processTicketOrder({ event: headlinerEvent, ticketType: "vip", quantity: 4 }, now);
  assert.deepStrictEqual(result, {
    ok: true,
    message: "Order accepted: 4 vip ticket(s) for ₱4,800.",
    priceTier: "headliner",
    unitPrice: 1200,
    total: 4800
  });
});

// ---- Invalid ----

test("T3 invalid: 0 tickets is rejected", () => {
  const result = checkTicketQuantity(standardEvent, "general", 0);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "Enter a whole number of 1 or more.");
});

test("T4 invalid: 2.5 tickets is rejected", () => {
  const result = checkTicketQuantity(standardEvent, "general", 2.5);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "Enter a whole number of 1 or more.");
});

test("T5 invalid: an event that already happened is rejected", () => {
  const pastEvent = makeEvent(["Adie"], { dateTime: "2026-10-01T19:00" });
  const result = checkEventOnSale(pastEvent, now);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "This event has already happened.");
});

test("T6 invalid: a sold-out event is rejected", () => {
  const soldOutEvent = makeEvent(["Adie"], { stock: { general: 0, premium: 0, vip: 0 } });
  const result = checkEventOnSale(soldOutEvent, now);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "Sorry, this event is sold out.");
});

test("T7 invalid: a ticket type that does not exist is rejected", () => {
  const result = checkTicketQuantity(standardEvent, "backstage", 1);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "Please choose a ticket type.");
});

test("T8 invalid: an order with a bad quantity stops before it is priced", () => {
  const result = processTicketOrder({ event: standardEvent, ticketType: "general", quantity: -1 }, now);
  assert.deepStrictEqual(result, { ok: false, message: "Enter a whole number of 1 or more." });
});

// ---- Boundary ----

test("T9 boundary: 10 tickets is allowed, 11 is rejected", () => {
  assert.strictEqual(checkTicketQuantity(standardEvent, "general", 10).ok, true);

  const result = checkTicketQuantity(standardEvent, "general", 11);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "You can buy at most 10 tickets per purchase.");
});

test("T10 boundary: buying exactly the tickets left is allowed, one more is rejected", () => {
  const lowStockEvent = makeEvent(["Dionela"], { stock: { general: 100, premium: 50, vip: 3 } });
  assert.strictEqual(checkTicketQuantity(lowStockEvent, "vip", 3).ok, true);

  const result = checkTicketQuantity(lowStockEvent, "vip", 4);
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.message, "Only 3 ticket(s) left for that type. Please lower your quantity.");
});

test("T11 boundary: 2 main artists is standard price, 3 is headliner price", () => {
  const twoMainArtists = makeEvent(["Zack Tabudlo", "Janine Teñoso"]);
  const threeMainArtists = makeEvent(["Zack Tabudlo", "Janine Teñoso", "Adie"]);

  assert.strictEqual(calculateOrderTotal(twoMainArtists, "vip", 1).unitPrice, 1000);
  assert.strictEqual(calculateOrderTotal(threeMainArtists, "vip", 1).unitPrice, 1200);
});

test("T12 boundary: the largest order is 10 VIP at a 4-main-artist event", () => {
  const allStarEvent = makeEvent(["Zack Tabudlo", "Janine Teñoso", "Dionela", "Adie"]);
  assert.strictEqual(checkTicketQuantity(allStarEvent, "vip", 10).ok, true);
  assert.strictEqual(calculateOrderTotal(allStarEvent, "vip", 10).total, 12000);
});

test("T13 boundary: an event 1 minute away is on sale, one starting now is not", () => {
  const oneMinuteAway = makeEvent(["Dionela"], { dateTime: "2026-10-18T12:01:00" });
  const startingNow = makeEvent(["Dionela"], { dateTime: "2026-10-18T12:00:00" });

  assert.strictEqual(checkEventOnSale(oneMinuteAway, now).ok, true);
  assert.strictEqual(checkEventOnSale(startingNow, now).ok, false);
});
