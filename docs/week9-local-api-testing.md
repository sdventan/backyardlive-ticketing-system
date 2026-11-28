# Week 9: Local HTTP API (Express)

The Backyard Live website talks to a **local Express server** running on your own computer. There is no AWS and no database here: orders are kept in the server's memory until it stops.

The same server also hands out the website, so the browser and the API share one address (`http://localhost:3371`) and no CORS setup is needed.

## How it fits together

```
Browser (checkout / Find My Order)
   │  fetch(...) with JSON
   ▼
server/server.js  (Express, http://localhost:3371)
   │  POST /api/orders                 → checks the customer, then calls processTicketOrder()
   │  GET  /api/orders/:transactionId  → finds a kept order
   ▼
backend/backend.js  (the Week 8 business rules, reused unchanged)
```

- **Local endpoint + JSON:** `server/server.js` reads JSON with `express.json()` and always answers in JSON, even for errors such as a body that isn't JSON.
- **Week 8 function reused:** the server calls `processTicketOrder` from `backend/backend.js`. The rules are not copied or rewritten.
- **Real browser form with fetch:** `src/03_js/app.js` sends the checkout with `fetch(\`${API_BASE_URL}/api/orders\`)`. Find My Order uses `fetch(\`${API_BASE_URL}/api/orders/${id}\`)`. When the page comes from `localhost`, `API_BASE_URL` is the local server. Anywhere else (the Amplify site), it is the AWS API.

## How to run it

You need Node.js 18 or newer.

1. Open a terminal in the project folder.
2. Install Express (first time only):
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   It prints `Backyard Live local API running at http://localhost:3371`.
4. Open **http://localhost:3371** in a browser and buy tickets as usual. Each API call shows in the terminal, for example `POST /api/orders -> 200`.
5. Press **Ctrl+C** in the terminal to stop the server.

If port 3371 is busy, run `PORT=3372 npm start` and open `http://localhost:3372` instead.

**Run the tests** (the server does not need to be running; the tests start their own copy):

```bash
npm test
```

This runs the 13 Week 8 backend tests, then the 11 API tests below.

## API reference

| Method and path | Send | Success | Failure |
|---|---|---|---|
| `GET /api/health` | nothing | `200 {"success":true,"message":"Backyard Live local API is running."}` | none |
| `POST /api/orders` | `{"eventId","ticketType","quantity","customerName","customerEmail","customerPhone"}` | `200 {"success":true,"persisted":true,"transactionId":"ORD-…","status":"Confirmed","total":400,…}` | `400 {"success":false,"message":"…"}` |
| `GET /api/orders/:transactionId` | nothing | `200 {"success":true,"transaction":{…the saved order…}}` | `404 {"success":false,"message":"No order was found with that confirmation number."}` |

Card details are checked in the browser only. They are never sent to the server.

## Messages the website shows

| Situation | What the customer sees |
|---|---|
| **Valid:** the server accepts the order | **Order Confirmed!** with the confirmation number, e.g. "Valentine's Day, total paid ₱2,400." |
| **Rejected:** the server says no | The server's own message in red, e.g. "You can buy at most 10 tickets per purchase." |
| **Connection:** the server is not running | "We couldn't reach the order system. Please check your connection and try again." |

## Expected vs. actual (API tests)

From `npm test` (`server/test-server.js`), run on Nov 27, 2026. Each test sends a real HTTP request to the Express server.

| # | Type | Test | Expected | Actual | Result |
|---|---|---|---|---|---|
| T1 | Valid | Standard order: Christmas, 2 General | 200, total 400 | 200, total 400, `ORD-e225c3ff-…` | Pass |
| T2 | Valid | Headliner: Valentine's Day, 2 VIP (+20%) | 200, total 2400 | 200, total 2400 | Pass |
| T3 | Invalid | Email `juan@` | 400 "Please enter a valid email." | 400 "Please enter a valid email." | Pass |
| T4 | Invalid | Event `evt-fake` | 400 "Please choose a valid event." | 400 "Please choose a valid event." | Pass |
| T5 | Invalid | Past event (Halloween, Oct 30, 2026) | 400 "This event has already happened." | 400 "This event has already happened." | Pass |
| T6 | Boundary | 10 tickets (the most allowed) | 200, total 2000 | 200, total 2000 | Pass |
| T7 | Boundary | 11 tickets (one over) | 400 "You can buy at most 10 tickets per purchase." | 400 "You can buy at most 10 tickets per purchase." | Pass |
| T8 | Boundary | 0 tickets | 400 "Enter a whole number of 1 or more." | 400 "Enter a whole number of 1 or more." | Pass |
| T9 | Invalid | Body is `not-json` | 400 "Request body must contain valid JSON." | 400 "Request body must contain valid JSON." | Pass |
| T10 | Retrieval | Look up the order from T1 | 200, Confirmed, Christmas, 2 general, total 400 | 200, Confirmed, Christmas, 2 general, total 400 | Pass |
| T11 | Retrieval | Look up `ORD-00000000` | 404 "No order was found with that confirmation number." | 404 "No order was found with that confirmation number." | Pass |

**11 of 11 passed.** The Week 8 backend tests (`backend/test-backend.js`) also passed, 13 of 13.

## Network evidence (browser → local server)

Recorded in the browser on Nov 27, 2026 while using the website at `http://localhost:3371`:

1. **Checkout:** Valentine's Day, 2 VIP, test card 4242 4242 4242 4242.
2. **Find My Order:** looked up that confirmation number, then a made-up one.
3. **Server stopped:** tried the lookup again.

**Browser network log**

```
POST http://localhost:3371/api/orders                                        → 200 OK
GET  http://localhost:3371/api/orders/ORD-0033e125-e8ef-4353-8db8-3b23aaab9317 → 200 OK
GET  http://localhost:3371/api/orders/ORD-00000000                           → 404 Not Found
```

**Server terminal at the same moment**

```
Backyard Live local API running at http://localhost:3371
8:41:28 PM  POST /api/orders -> 200
8:41:32 PM  GET /api/orders/ORD-0033e125-e8ef-4353-8db8-3b23aaab9317 -> 200
8:41:33 PM  GET /api/orders/ORD-00000000 -> 404
```

**What the page showed**

| Step | Page |
|---|---|
| Checkout | **Order Confirmed!** `ORD-0033e125-e8ef-4353-8db8-3b23aaab9317`, "Valentine's Day, total paid ₱2,400." |
| Find My Order (saved number) | "✓ Order found." Confirmed · Valentine's Day · Sun, Feb 14, 2027 · 2 × VIP · ₱1,200 (headliner +20%) · ₱2,400 |
| Find My Order (`ORD-00000000`) | "No order was found with that confirmation number." (from the server's 404) |
| Server stopped | "We couldn't reach the order system. Please check your connection and try again." |

To see this yourself, open the browser's DevTools (**Cmd+Option+I** on Mac, **F12** on Windows), go to the **Network** tab, filter by `api`, and place an order.

## Files

| File | Purpose |
|---|---|
| `server/server.js` | The Express server: website and JSON API |
| `server/test-server.js` | 11 expected-vs-actual API tests |
| `backend/backend.js` | Week 8 business rules, reused by the server (and by the AWS Lambda) |
| `src/03_js/app.js` | The website's `fetch` calls; picks the local or AWS API |
| `package.json` | `npm start` and `npm test` scripts, and the Express dependency |
