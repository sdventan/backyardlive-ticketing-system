# Backyard Live Concert Ticketing System

**Live site:** https://main.d98owfusrr0p3.amplifyapp.com

## I. Business Scenario

Currently, the concert venue "The Backyard Live" only accepts walk-in tickets for customers. Now that the venue is gaining more traction, people are requesting to reserve slots online ahead of time. Right now, the only way to guarantee entry to the show is to physically show up and buy a ticket at the door, on a first-come, first-served basis, with no way to know if the show is sold out or not.

This project designs and builds a web-based ticketing system that lets customers browse upcoming events, check ticket availability, buy tickets online, and get a confirmation number to keep for their order.

## II. Project Purpose

The goal of this system is to replace the venue's manual walk-in ticketing process with an online platform that:

- Displays upcoming events, their lineups, and ticket prices
- Lets customers check out online in three steps: user info, ticket type, and payment
- Checks every order against the venue's business rules on the server before accepting it
- Saves each confirmed order and gives the customer a confirmation number to look it up later

## III. How It Works

```
Browser (AWS Amplify)  →  Amazon API Gateway (HTTP API)  →  AWS Lambda  →  Amazon DynamoDB
index / events /          POST /api/orders                  lambda/index.js   MIS3371-TicketOrders
artists / primary.html /  GET  /api/orders/{transactionId}  + backend.js      (one item per order)
orders.html
```

1. The customer picks a show on **Upcoming Events** or an artist's page, which opens the checkout (`primary.html?eventId=evt-christmas`).
2. Each field is checked as the customer types: green when valid, amber while incomplete, red when invalid.
3. On **Submit Payment**, `app.js` sends the order (event, ticket type, quantity, name, email, phone) to `POST /api/orders`. **Card details are checked in the browser only and are never sent or saved.**
4. Lambda checks the customer details and runs the business rules in `backend/backend.js`. If the order passes, it saves it to DynamoDB and returns a confirmation number such as `ORD-0a8d30ef-…`.
5. The page shows **Order Confirmed!** with that number (click it to copy) and asks the customer to save it. For help, customers email **backyardlive@gmail.com** with their confirmation number. The **More Events!** and **Check Artists!** buttons take them back to browsing.
6. **Find My Order** (on the confirmation page and the homepage) opens `orders.html`, which looks the order up with `GET /api/orders/{transactionId}` and shows what DynamoDB saved: status, event, tickets, price, total, name, email, and order time.

### Business Rules

| Rule | Details |
|---|---|
| Event must be on sale | No tickets for events that already happened or are sold out. |
| Ticket quantity | 1 to 10 tickets per order, whole numbers only, and never more than what is left. Each event has 100 General, 50 Premium, and 20 VIP tickets. |
| Pricing | General ₱200, Premium ₱500, VIP ₱1,000. Headliner shows (3 or more main artists, such as Valentine's Day) cost 20% more: ₱240 / ₱600 / ₱1,200. |

The browser and the server both enforce these rules, so an order that skips the website is still checked.

### Events

| Event | Date | Pricing |
|---|---|---|
| Halloween | Oct 30, 2026 | Standard (now past, so it can't be bought) |
| Thanksgiving | Nov 28, 2026 | Standard |
| Christmas | Dec 24, 2026 | Standard |
| New Year | Dec 30, 2026 | Standard |
| Valentine's Day | Feb 14, 2027 | Headliner (+20%) |

### Test Data

Use test cards only, for example **4242 4242 4242 4242** or **5555 5555 5555 4444**, with any future expiry (such as `12/30`) and any 3-digit CVV (such as `123`). Card numbers must pass the Luhn checksum, so made-up numbers are rejected.

### Running It Locally (Week 9)

The project also runs entirely on your own computer with a local **Express** server. There's no AWS and no database: orders are kept in memory until the server stops. The server serves the website and the JSON API, and reuses the Week 8 rules in `backend/backend.js`.

```bash
npm install
```

```bash
npm start
```

Then open **http://localhost:3371** (the port matches the course number). Opened from `localhost`, the website automatically uses the local API. The live Amplify site keeps using AWS. Run every test with `npm test`. Full details, API tests, and network evidence are in [Week 9 Local API](docs/week9-local-api-testing.md).

## IV. Project Documents

### Project Foundation

| Document | Description |
|---|---|
| [Business Problem](docs/01-project-foundation/business-problem.docx) | Explains why the venue needs online ticketing, what the walk-in-only process costs the business, and what is in and out of scope. |
| [Team Charter](docs/01-project-foundation/team-charter.docx) | Defines each member's role, team norms, Git workflow, and accountability expectations. |

### Project Requirements

| Document | Description |
|---|---|
| [Stakeholders](docs/02-project-requirements/stakeholders.docx) | Identifies everyone affected by the system and what each group needs from it. |
| [Main Transaction](docs/02-project-requirements/main-transaction.docx) | Describes the core ticket purchase from start to finish. |
| [Requirements](docs/02-project-requirements/requirements.docx) | Lists what the system must do, covering functional and non-functional needs. |
| [User Stories and Acceptance Criteria](docs/02-project-requirements/user-stories-acceptance.docx) | Customer-focused stories with the conditions that show each one is done. |
| [Business Rules](docs/02-project-requirements/business-rules.docx) | The rules the system must enforce, such as ticket limits per order, ticket holds, and payment checks. |

### System Design

| Document | Description |
|---|---|
| [Workflow Diagram](docs/03-system-design/workflow.docx) | Step-by-step flow of the purchase across the forms, with decision points and failure paths. |
| [State Model](docs/03-system-design/state-model.docx) | The states an order moves through and what triggers each change. |
| [Data Dictionary](docs/03-system-design/data-dictionary.docx) | Every data field with its meaning, type, source, rules, and an example. |
| [Architecture](docs/03-system-design/architecture.docx) | How the system splits into presentation, application, and data tiers. |
| [Responsibility Notes](docs/03-system-design/responsibility-notes.docx) | What each tier (presentation, application, data) owns and does, and what it must not do. |
| [Exception Paths](docs/03-system-design/exception-paths.docx) | The 11 known failure points (E1–E11), which ones end the transaction, and how the system recovers from each. |

### Testing and Team

| Document | Description |
|---|---|
| [Week 8 Backend Testing](docs/week8-backend-testing.md) | How to run the backend tests, the business rules they check, and expected vs. actual results for all 13 test cases. |
| [Week 9 Local API](docs/week9-local-api-testing.md) | How to run the local Express API, the endpoints, 11 expected-vs-actual API tests, and network evidence of the browser calling the local server. |
| [Team Contribution Tracker](<MIS 3371 Team Contribution Tracker (Group 9).xlsx>) | Each member's contributions to the project. |

## V. Repository Structure

```
├── README.md
├── package.json            # npm start (local Express server) and npm test
├── MIS 3371 Team Contribution Tracker (Group 9).xlsx
├── index.html              # Homepage: logo, image marquee, description, links to events, artists, and Find My Order
├── events.html             # Upcoming events grid; each card opens checkout for that show
├── artists.html            # Performing artists grid; each show date links to checkout
├── primary.html            # Three-step checkout and order confirmation
├── orders.html             # Find My Order: look up a saved order by confirmation number
├── backend/
│   ├── backend.js          # Business rules (used by the local Express server and the Lambda)
│   └── test-backend.js     # 13 backend tests: valid, invalid, and boundary cases
├── server/
│   ├── server.js           # Week 9 local Express server: website + JSON API on http://localhost:3371
│   └── test-server.js      # 11 expected-vs-actual API tests
├── lambda/
│   └── index.js            # AWS Lambda handler: validates, saves, and looks up orders
├── docs/
│   ├── 01-project-foundation/
│   ├── 02-project-requirements/
│   ├── 03-system-design/
│   ├── week8-backend-testing.md
│   └── week9-local-api-testing.md
└── src/
    ├── 01_html/            # Dated snapshots of primary.html, one per class session / milestone
    ├── 02_css/
    │   └── styles.css      # Shared stylesheet for all pages
    ├── 03_js/
    │   └── app.js          # Front-end logic, live field checks, and the API calls
    └── 04_images/
        ├── artist-images/  # Artist photos
        ├── event-images/   # Event posters
        ├── backyard_live_*_banner.png   # Page banners
        ├── backyard_live_seatmap_*.png  # Seat maps (standard and headliner)
        ├── backyard_live_logo.png
        └── app-background.jpg
```

## VI. Development Progress

| File | Stage | Progress Made |
|---|---|---|
| [index.html](index.html) | Homepage | Backyard Live logo, a looping marquee of event posters, a short description, and buttons to Upcoming Events and Performing Artists. |
| [events.html](events.html) | Upcoming events | Banner (clickable back to the homepage) and a grid of the 5 events with poster, date, and lineup. Each card opens checkout for that show and glows in the event's accent color on hover. |
| [artists.html](artists.html) | Performing artists | Banner and a grid of the 4 main artists with photos. Each artist lists the shows they play, and each show links straight to checkout. |
| [primary.html](primary.html) | Checkout | Three steps shown one at a time: **User Info** (name, email, phone with a country code picker), **Ticket Type** (quantity, type with prices, live total, and the seat map), and **Payment** (card, MM/YY expiry, CVV, billing address, and an optional separate mailing address). The chosen event's poster and details stay beside the forms. After payment it shows **Order Confirmed!** with a click-to-copy confirmation number, the support email, a **Find My Order** button, and **More Events!** / **Check Artists!** buttons. Past, sold-out, or missing events show a message instead of the forms. |
| [orders.html](orders.html) | Find My Order | Enter a confirmation number to see the saved order from DynamoDB (status, event, date, tickets, price each, total, name, email, order time). Opening it from the confirmation page fills in the number and looks it up right away. Blank or badly formatted numbers are caught before calling the API, and unknown numbers show the server's "No order was found" message. |
| [sep14_session1_practice.html](src/01_html/sep14_session1_practice.html) | Semantic HTML basics | Built the page skeleton with `header`, `main`, `section`, and `footer`. Added the page title and a written description of the ticket purchase process. No forms or styling yet. |
| [sep16_session2_practice.html](src/01_html/sep16_session2_practice.html) | Forms and native constraints | Added the four ticket purchase forms: Choose Event, User Info, Choosing Ticket Type, and Payment Processing. Each form uses a `fieldset`, `legend`, labels tied to inputs, dropdowns, `required` fields, and its own submit button. Still unstyled. |
| [sep21_session1_practice.html](src/01_html/sep21_session1_practice.html) | Styling and data dictionary alignment | Linked the external `styles.css` and Google Fonts. Added the logo header, the looping event image banner, and a visually hidden `h1` for screen readers. Renamed form fields to match the data dictionary and corrected input types. |
| [sep27_milestone1.2.html](src/01_html/sep27_milestone1.2.html) | Milestone 1.2 submission | Final static client-side interface: complete HTML structure plus external CSS, with responsive behavior and fluid font sizing. JavaScript is not part of this milestone. |
| [oct5_session1_practice.html](src/01_html/oct5_session1_practice.html) | JavaScript validation | Linked `app.js`. Added mailing address fields, split billing address into street, city, state, and ZIP, added a "billing same as mailing" checkbox, and an on-page message under the ticket form. |
| [oct18_milestone2.html](src/01_html/oct18_milestone2.html) | Milestone 2 submission | Client-side system with JavaScript checks on the user info, ticket, and payment forms. Each form shows its result in a message under the fields. |
| [app.js](src/03_js/app.js) | Front-end logic | Holds the 5 events, builds the event and artist cards, and reads the chosen event from the checkout link. Runs the checkout steps, live prices and totals (20% higher for headliner shows), and ticket limits. Checks every field as the customer types, including a Luhn check for card numbers and an automatic slash in the expiry date. Sends the order to the API and shows the confirmation number. The API Gateway Invoke URL is set at the top of the file (`CLOUD_API_URL`). When the page is opened from `localhost`, it uses the local Express API instead. |
| [styles.css](src/02_css/styles.css) | Shared stylesheet | Dark textured background with a black-and-white theme and blood-red accents. Bebas Neue headings and Courier Prime text. Two-column checkout with a sticky event card, field states (green, amber, red), custom dropdown arrows, the confirmation panel, and a one-column layout for tablets and phones. |
| [backend.js](backend/backend.js) | Business rules | Three rules: no tickets for past or sold-out events; 1–10 tickets per order and no more than what is left; 20% higher prices for events with 3 or more main artists. `processTicketOrder` runs them in order and stops at the first one that fails. Reused unchanged by the local Express server and the Lambda function. |
| [test-backend.js](backend/test-backend.js) | Backend tests | 13 tests: 2 valid, 6 invalid, and 5 boundary cases. Run with `node backend/test-backend.js`. |
| [server.js](server/server.js) | Week 9 local Express API | Serves the website and a JSON API on `http://localhost:3371`: `POST /api/orders` checks the customer and calls `processTicketOrder` from `backend.js`, then keeps the order in memory with an `ORD-` confirmation number. `GET /api/orders/:transactionId` returns it. Every error is answered in JSON, and each API call is printed in the terminal. |
| [test-server.js](server/test-server.js) | Week 9 API tests | 11 tests over real HTTP: 2 valid, 4 invalid, 3 boundary, and 2 retrieval. Run with `npm run test:api`. |
| [index.js](lambda/index.js) | AWS Lambda handler | `POST /api/orders`: checks the customer details, runs `backend.js` against the server's own copy of the events, and saves the order to DynamoDB with a unique `ORD-` confirmation number. `GET /api/orders/{transactionId}`: returns the saved order, or "No order was found with that confirmation number." |

## VII. Deployment (Week 11)

| Service | Setup |
|---|---|
| **AWS Amplify** | Hosts the front end. Deployed manually from a zip with `index.html` at the top level next to the `src` folder. |
| **Amazon API Gateway** | HTTP API with `POST /api/orders` and `GET /api/orders/{transactionId}`, both attached to the Lambda, `$default` stage with automatic deployment. CORS allows the Amplify site, `GET` and `POST`, and the `content-type` header. |
| **AWS Lambda** | `MIS3371-BackyardLiveTicketSystem`, Node.js, handler `index.handler`, role `LabRole`. Files: `index.js` and `backend/backend.js`. Environment variable `TABLE_NAME = MIS3371-TicketOrders`. |
| **Amazon DynamoDB** | Table `MIS3371-TicketOrders`, partition key `transactionId` (String). Each item stores the event, ticket type, quantity, price tier, unit price, total, customer name, email, phone, status, and time submitted. No card details. |

### Redeploying the front end

Run this from the project folder, then upload the zip in Amplify under **Deploy updates**:

```bash
zip -r ~/Desktop/backyard-live-site.zip index.html events.html artists.html primary.html orders.html src -x "*.DS_Store" -x "src/01_html/*"
```

Zip the files themselves, not the project folder, or every path ends up one folder too deep and the styles won't load.

## VIII. Team Members

| Name | Role |
|--------------------|-----------------------------|
| Caitlin Sebastian | Requirements & Product Lead |
| Lorenzo De Villa | UI & Accessibility Lead |
| Miguel Santiago | JavaScript & Logic Lead |
| Stephen Ventanilla | Git & Integration Lead |
| Subhan Chaipiwala | Documentation Lead |
