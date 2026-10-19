# Week 8 Backend Testing

Local backend business rules for Backyard Live ticket orders. It is not connected to the website yet.

| File | What it is |
|---|---|
| [backend/backend.js](../backend/backend.js) | The 3 business rules, plus `processTicketOrder`, which receives one order and runs every rule. |
| [backend/test-backend.js](../backend/test-backend.js) | 13 tests: 2 valid, 6 invalid, 5 boundary. |

## How to Run the Tests

You need [Node.js](https://nodejs.org/) version 22 or newer. From the main project folder, run:

```bash
node backend/test-backend.js
```

Every test should show a ✔. The last lines should say `pass 13` and `fail 0`.

## Business Rules

| Rule | What it checks |
|---|---|
| Rule 1: Event on sale (BR-8) | No tickets for events that already started or are sold out. |
| Rule 2: Ticket quantity (BR-2, BR-4) | 1–10 tickets per order, and not more than what is left for that ticket type. |
| Rule 3: Price | ₱200 / ₱500 / ₱1,000. Events with 3 or more main artists cost 20% more: ₱240 / ₱600 / ₱1,200. |

`processTicketOrder` checks Rule 1, then Rule 2, and only then calculates the price (Rule 3). If a rule fails, it stops and returns that rule's message, so an invalid order is never priced.

## Results

Run on October 18, 2026 with Node.js v24.13.0. **13 tests, 13 passed, 0 failed.**

The tests use a fixed current time of October 18, 2026, 12:00 PM, so results don't change from day to day.

| Test | Type | Rule | Input | Expected | Actual | Pass |
|---|---|---|---|---|---|---|
| T1 | Valid | 1, 2, 3 | Order: 2 General tickets, event with 1 main artist | Accepted: "Order accepted: 2 general ticket(s) for ₱400.", standard price ₱200 each | Accepted: "Order accepted: 2 general ticket(s) for ₱400.", standard price ₱200 each | ✅ |
| T2 | Valid | 1, 2, 3 | Order: 4 VIP tickets, event with 3 main artists | Accepted: "Order accepted: 4 vip ticket(s) for ₱4,800.", headliner price ₱1,200 each | Accepted: "Order accepted: 4 vip ticket(s) for ₱4,800.", headliner price ₱1,200 each | ✅ |
| T3 | Invalid | 2 | 0 General tickets | Rejected: "Enter a whole number of 1 or more." | Rejected: "Enter a whole number of 1 or more." | ✅ |
| T4 | Invalid | 2 | 2.5 General tickets | Rejected: "Enter a whole number of 1 or more." | Rejected: "Enter a whole number of 1 or more." | ✅ |
| T5 | Invalid | 1 | Event on October 1, 2026 (already happened) | Rejected: "This event has already happened." | Rejected: "This event has already happened." | ✅ |
| T6 | Invalid | 1 | Event with 0 tickets left of every type | Rejected: "Sorry, this event is sold out." | Rejected: "Sorry, this event is sold out." | ✅ |
| T7 | Invalid | 2 | Ticket type "backstage" (does not exist) | Rejected: "Please choose a ticket type." | Rejected: "Please choose a ticket type." | ✅ |
| T8 | Invalid | 2 | Order: -1 General tickets | Rejected: "Enter a whole number of 1 or more.", with no price calculated | Rejected: "Enter a whole number of 1 or more.", with no price calculated | ✅ |
| T9 | Boundary | 2 | 10 tickets, then 11 tickets | 10 accepted; 11 rejected: "You can buy at most 10 tickets per purchase." | 10 accepted; 11 rejected: "You can buy at most 10 tickets per purchase." | ✅ |
| T10 | Boundary | 2 | Only 3 VIP left: buy 3, then buy 4 | 3 accepted; 4 rejected: "Only 3 ticket(s) left for that type. Please lower your quantity." | 3 accepted; 4 rejected: "Only 3 ticket(s) left for that type. Please lower your quantity." | ✅ |
| T11 | Boundary | 3 | 1 VIP at an event with 2 main artists, then 3 main artists | 2 main artists: ₱1,000; 3 main artists: ₱1,200 | 2 main artists: ₱1,000; 3 main artists: ₱1,200 | ✅ |
| T12 | Boundary | 2, 3 | 10 VIP tickets, event with 4 main artists (largest possible order) | Accepted, total ₱12,000 | Accepted, total ₱12,000 | ✅ |
| T13 | Boundary | 1 | Event 1 minute from now, then an event starting right now | 1 minute away: on sale; starting now: rejected | 1 minute away: on sale; starting now: rejected | ✅ |

## Checking the Tests Catch Mistakes

To make sure the tests really check the rules, they were also run against a broken copy of `backend.js`:

- Max tickets changed from 10 to 11
- Headliner price starting at 4 main artists instead of 3

The tests caught both mistakes: T2, T9, and T11 failed. The real `backend.js` was not changed.
