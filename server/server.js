// Week 9 local HTTP API for Backyard Live ticket orders (LOCAL ONLY: no AWS, no database)
//
// Run it with:  npm start   then open  http://localhost:3371
//
// One server does both jobs:
//   - serves the website (index, events, artists, checkout, Find My Order)
//   - answers the JSON API the website calls with fetch
//
//   GET  /api/health                   -> is the server running?
//   POST /api/orders                   -> check the order with backend.js, keep it, return a confirmation number
//   GET  /api/orders/:transactionId    -> look up a kept order by its confirmation number
//
// Orders are kept in memory, so they disappear when the server stops.
// The responses match the AWS Lambda version (lambda/index.js), so the website works with either one.

const path = require("node:path");
const { randomUUID } = require("node:crypto");
const express = require("express");

// Week 8 business rules, reused exactly as they are
const { processTicketOrder } = require("../backend/backend");

const ROOT = path.join(__dirname, "..");
const PORT = Number(process.env.PORT) || 3371; // 3371, like the course number

// The server's own copy of the events. Dates, lineups, and stock come from here,
// never from the browser, so a customer can't change them before ordering.
const EVENTS = {
  "evt-halloween": {
    name: "Halloween",
    dateTime: "2026-10-30T19:00",
    mainArtists: ["Zack Tabudlo", "Janine Teñoso"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-thanksgiving": {
    name: "Thanksgiving",
    dateTime: "2026-11-28T19:00",
    mainArtists: ["Dionela", "Adie"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-christmas": {
    name: "Christmas",
    dateTime: "2026-12-24T19:00",
    mainArtists: ["Adie", "Janine Teñoso"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-newyear": {
    name: "New Year",
    dateTime: "2026-12-30T19:00",
    mainArtists: ["Zack Tabudlo", "Dionela"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-valentines": {
    name: "Valentine's Day",
    dateTime: "2027-02-14T19:00",
    mainArtists: ["Zack Tabudlo", "Janine Teñoso", "Dionela", "Adie"],
    stock: { general: 100, premium: 50, vip: 20 }
  }
};

// Same customer checks as the Lambda: the browser checks too, but the server has the final say
function checkCustomer(body) {
  const name = String(body.customerName || "").trim();
  const email = String(body.customerEmail || "").trim();
  const phoneDigits = String(body.customerPhone || "").replace(/[\s\-()+]/g, "");

  if (name.length < 2) {
    return "Please enter your full name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return "Please enter a valid email.";
  }
  if (!/^\d{7,15}$/.test(phoneDigits)) {
    return "Please enter a valid phone number.";
  }
  return "";
}

function createApp() {
  const app = express();

  // Confirmed orders, keyed by confirmation number (memory only)
  const orders = new Map();

  app.use(express.json());

  // Print every API call in the terminal, as evidence of the browser talking to the server
  app.use("/api", (req, res, next) => {
    res.on("finish", () => {
      if (process.env.QUIET !== "1") {
        console.log(`${new Date().toLocaleTimeString()}  ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
      }
    });
    next();
  });

  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "Backyard Live local API is running.", orders: orders.size });
  });

  app.post("/api/orders", (req, res) => {
    const body = req.body || {};

    const ticketEvent = EVENTS[body.eventId];
    if (!ticketEvent) {
      return res.status(400).json({ success: false, message: "Please choose a valid event." });
    }

    const customerProblem = checkCustomer(body);
    if (customerProblem) {
      return res.status(400).json({ success: false, message: customerProblem });
    }

    // backend.js owns the business rules: event on sale, 1-10 tickets within stock, price
    const result = processTicketOrder({
      event: ticketEvent,
      ticketType: body.ticketType,
      quantity: Number(body.quantity)
    });

    if (!result.ok) {
      return res.status(400).json({ success: false, message: result.message });
    }

    // The official record: ID, time, status, and prices are set by the server, never the browser.
    // Card details are never sent here or kept.
    const record = {
      transactionId: `ORD-${randomUUID()}`,
      submittedAt: new Date().toISOString(),
      status: "Confirmed",
      eventId: body.eventId,
      eventName: ticketEvent.name,
      eventDate: ticketEvent.dateTime,
      ticketType: body.ticketType,
      quantity: Number(body.quantity),
      priceTier: result.priceTier,
      unitPrice: result.unitPrice,
      total: result.total,
      customerName: String(body.customerName).trim(),
      customerEmail: String(body.customerEmail).trim(),
      customerPhone: String(body.customerPhone).trim()
    };
    orders.set(record.transactionId, record);

    res.json({
      success: true,
      persisted: true,
      transactionId: record.transactionId,
      status: record.status,
      total: record.total,
      message: `Order saved. Your confirmation number is ${record.transactionId}.`
    });
  });

  app.get("/api/orders/:transactionId", (req, res) => {
    const order = orders.get(req.params.transactionId.trim());
    if (!order) {
      return res.status(404).json({ success: false, message: "No order was found with that confirmation number." });
    }
    res.json({ success: true, transaction: order });
  });

  // Unknown API paths answer in JSON too
  app.use("/api", (req, res) => {
    res.status(404).json({ success: false, message: "Unknown API route." });
  });

  // A body that isn't valid JSON gets a clear 400 instead of an HTML error page
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ success: false, message: "Request body must contain valid JSON." });
    }
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong saving or reading the order. Please try again." });
  });

  // The website: only the pages and the src folder, not the backend or docs
  app.use("/src", express.static(path.join(ROOT, "src")));
  for (const page of ["index.html", "events.html", "artists.html", "primary.html", "orders.html"]) {
    app.get(`/${page}`, (req, res) => res.sendFile(path.join(ROOT, page)));
  }
  app.get("/", (req, res) => res.sendFile(path.join(ROOT, "index.html")));

  return app;
}

// Start the server when run directly (npm start); tests start their own copy
if (require.main === module) {
  const server = createApp().listen(PORT, () => {
    console.log(`Backyard Live local API running at http://localhost:${PORT}`);
    console.log("Open that address in your browser. Press Ctrl+C to stop.");
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Stop the other program, or pick another port: PORT=3372 npm start`);
    } else {
      console.error(error);
    }
    process.exit(1);
  });
}

module.exports = { createApp, EVENTS };
