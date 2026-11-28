// Week 9 local API tests: real HTTP requests to the Express server, expected vs actual
//
// Run with:  npm run test:api   (or: node server/test-server.js)
// Starts its own copy of the server on a free port, so nothing else needs to be running.

process.env.QUIET = "1"; // keep the request log out of the test output
const { createApp } = require("./server");

const customer = {
  customerName: "Juan Dela Cruz",
  customerEmail: "juan@example.com",
  customerPhone: "+63 917 123 4567"
};

// Each case: what we send, and the status and message (or total) we expect back
const cases = [
  { id: "T1", type: "Valid", name: "Standard order (Christmas, 2 General)",
    send: { eventId: "evt-christmas", ticketType: "general", quantity: 2, ...customer },
    expect: { status: 200, total: 400 } },
  { id: "T2", type: "Valid", name: "Headliner pricing (Valentine's Day, 2 VIP, +20%)",
    send: { eventId: "evt-valentines", ticketType: "vip", quantity: 2, ...customer },
    expect: { status: 200, total: 2400 } },
  { id: "T3", type: "Invalid", name: "Bad email",
    send: { eventId: "evt-christmas", ticketType: "general", quantity: 2, ...customer, customerEmail: "juan@" },
    expect: { status: 400, message: "Please enter a valid email." } },
  { id: "T4", type: "Invalid", name: "Event that does not exist",
    send: { eventId: "evt-fake", ticketType: "general", quantity: 2, ...customer },
    expect: { status: 400, message: "Please choose a valid event." } },
  { id: "T5", type: "Invalid", name: "Past event (Halloween)",
    send: { eventId: "evt-halloween", ticketType: "general", quantity: 2, ...customer },
    expect: { status: 400, message: "This event has already happened." } },
  { id: "T6", type: "Boundary", name: "Most tickets allowed (10)",
    send: { eventId: "evt-christmas", ticketType: "general", quantity: 10, ...customer },
    expect: { status: 200, total: 2000 } },
  { id: "T7", type: "Boundary", name: "One over the limit (11)",
    send: { eventId: "evt-christmas", ticketType: "general", quantity: 11, ...customer },
    expect: { status: 400, message: "You can buy at most 10 tickets per purchase." } },
  { id: "T8", type: "Boundary", name: "Zero tickets",
    send: { eventId: "evt-christmas", ticketType: "general", quantity: 0, ...customer },
    expect: { status: 400, message: "Enter a whole number of 1 or more." } },
  { id: "T9", type: "Invalid", name: "Body is not JSON",
    raw: "not-json",
    expect: { status: 400, message: "Request body must contain valid JSON." } }
];

async function run() {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  let passed = 0;
  let total = 0;
  let savedId = "";

  function report(id, type, name, expected, actual, ok) {
    total += 1;
    if (ok) passed += 1;
    console.log(`${ok ? "PASS" : "FAIL"}  ${id} [${type}] ${name}`);
    console.log(`      expected: ${expected}`);
    console.log(`      actual:   ${actual}`);
  }

  for (const c of cases) {
    const response = await fetch(`${base}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: c.raw ?? JSON.stringify(c.send)
    });
    const body = await response.json();

    const expected = `${c.expect.status} ${c.expect.total !== undefined ? `total ${c.expect.total}` : `"${c.expect.message}"`}`;
    const actual = `${response.status} ${body.success ? `total ${body.total}, ${body.transactionId}` : `"${body.message}"`}`;
    const ok = response.status === c.expect.status &&
      (c.expect.total !== undefined ? body.success === true && body.total === c.expect.total : body.message === c.expect.message);

    if (c.id === "T1" && body.transactionId) savedId = body.transactionId;
    report(c.id, c.type, c.name, expected, actual, ok);
  }

  // Look up the order saved in T1, then one that doesn't exist
  const found = await fetch(`${base}/api/orders/${encodeURIComponent(savedId)}`);
  const foundBody = await found.json();
  report("T10", "Retrieval", "Look up the order saved in T1",
    `200, Confirmed, Christmas, 2 general, total 400`,
    `${found.status}, ${foundBody.transaction?.status}, ${foundBody.transaction?.eventName}, ${foundBody.transaction?.quantity} ${foundBody.transaction?.ticketType}, total ${foundBody.transaction?.total}`,
    found.status === 200 && foundBody.transaction?.transactionId === savedId && foundBody.transaction?.total === 400);

  const missing = await fetch(`${base}/api/orders/ORD-00000000`);
  const missingBody = await missing.json();
  report("T11", "Retrieval", "Look up a confirmation number that does not exist",
    `404 "No order was found with that confirmation number."`,
    `${missing.status} "${missingBody.message}"`,
    missing.status === 404 && missingBody.message === "No order was found with that confirmation number.");

  server.close();
  console.log(`\n${passed} of ${total} API tests passed.`);
  process.exit(passed === total ? 0 : 1);
}

run().catch((error) => {
  console.error("Could not run the API tests:", error);
  process.exit(1);
});
