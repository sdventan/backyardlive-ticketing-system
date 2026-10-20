# Concert Ticketing System

## I. Business Scenario

Currently, the concert venue "The Backyard Live" only accepts walk-in tickets for customers. Now that the venue is gaining more traction, people are requesting to reserve slots online ahead of time. Right now, the only way to guarantee entry to the show is to physically show up and buy a ticket at the door, on a first-come, first-served basis, with no way to know if the show is sold out or not.

This project designs and builds a web-based ticketing system that lets customers browse upcoming events, check real-time ticket availability, purchase tickets online with secure payment processing, and receive a digital ticket by email.

## II. Project Purpose

The goal of this system is to replace the venue's manual walk-in ticketing process with an online platform that:

- Displays upcoming events and real-time ticket availability
- Allows customers to securely check out and pay for tickets online
- Automatically records transactions and updates ticket inventory
- Generates and delivers a digital ticket to the customer after a successful purchase

## III. Project Documents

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
| [Workflow Diagram](docs/03-system-design/workflow.docx) | Step-by-step flow of the purchase across the four forms, with decision points and failure paths. |
| [State Model](docs/03-system-design/state-model.docx) | The states an order moves through and what triggers each change. |
| [Data Dictionary](docs/03-system-design/data-dictionary.docx) | Every data field with its meaning, type, source, rules, and an example. |
| [Architecture](docs/03-system-design/architecture.docx) | How the system splits into presentation, application, and data tiers. |
| [Responsibility Notes](docs/03-system-design/responsibility-notes.docx) | What each tier (presentation, application, data) owns and does, and what it must not do. |
| [Exception Paths](docs/03-system-design/exception-paths.docx) | The 11 known failure points (E1–E11), which ones end the transaction, and how the system recovers from each. |

### Testing

| Document | Description |
|---|---|
| [Week 8 Backend Testing](docs/week8-backend-testing.md) | How to run the backend tests, the business rules they check, and expected vs. actual results for all 13 test cases. |

## IV. Repository Structure

```
├── README.md
├── index.html              # Homepage: banner, description, and links to events and artists
├── events.html             # Upcoming events grid
├── artists.html            # Performing artists grid
├── primary.html            # Working copy of the ticket forms: all new changes go here
├── backend/
│   ├── backend.js          # Business rules for ticket orders
│   └── test-backend.js     # Backend tests: valid, invalid, and boundary cases
├── docs/
│   ├── 01-project-foundation/
│   ├── 02-project-requirements/
│   ├── 03-system-design/
│   └── week8-backend-testing.md
└── src/
    ├── 01_html/            # Dated snapshots of primary.html, one per class session / milestone
    ├── 02_css/
    │   └── styles.css      # Shared stylesheet for all pages
    ├── 03_js/
    │   └── app.js          # Client-side form logic
    └── 04_images/
        ├── event-images/   # Event banner images
        ├── app-background.jpg
        └── backyard_live_logo.png
```

## V. Development Progress

| File | Stage | Progress Made |
|---|---|---|
| [index.html](index.html) | Homepage | Logo banner, a short description of Backyard Live, and buttons to Upcoming Events and Performing Artists. |
| [events.html](events.html) | Upcoming events | Grid of event cards with a poster, date and time, event name, and performers. Event details are placeholders for now. |
| [artists.html](artists.html) | Performing artists | Grid of artist cards with when and in which event each artist performs. Artist details are placeholders for now. |
| [primary.html](primary.html) | Ticket checkout (working file) | Opens with the event picked on the events or artists page (for example `primary.html?eventId=evt-halloween`) and shows its poster, date, lineup, and pricing tier above the User Info, Ticket Type, and Payment forms. Without a valid, upcoming, available event, it shows "Please choose an event first" instead of the forms. All new changes start here. |
| [sep14_session1_practice.html](src/01_html/sep14_session1_practice.html) | Semantic HTML basics | Built the page skeleton with `header`, `main`, `section`, and `footer`. Added the page title and a written description of the ticket purchase process. No forms or styling yet. |
| [sep16_session2_practice.html](src/01_html/sep16_session2_practice.html) | Forms and native constraints | Added the four ticket purchase forms: Choose Event, User Info, Choosing Ticket Type, and Payment Processing. Each form uses a `fieldset`, `legend`, labels tied to inputs, dropdowns, `required` fields, and its own submit button. Still unstyled. |
| [sep21_session1_practice.html](src/01_html/sep21_session1_practice.html) | Styling and data dictionary alignment | Linked the external `styles.css` and Google Fonts. Added the logo header, the looping event image banner, and a visually hidden `h1` for screen readers. Renamed form fields to match the data dictionary and corrected input types (`tel` for phone, `month` for card expiry, numeric text inputs with length limits for card number and CVV). |
| [sep27_milestone1.2.html](src/01_html/sep27_milestone1.2.html) | Milestone 1.2 submission | Final static client-side interface: complete HTML structure plus external CSS, with responsive behavior and the fluid font sizing. JavaScript is not part of this milestone. |
| [oct5_session1_practice.html](src/01_html/oct5_session1_practice.html) | JavaScript validation | Linked `app.js`. Added mailing address fields, split billing address into street, city, state, and ZIP, added a "billing same as mailing" checkbox, and an on-page message under the ticket form. |
| [oct18_milestone2.html](src/01_html/oct18_milestone2.html) | Milestone 2 submission | Client-side system with JavaScript checks on the user info, ticket, and payment forms. Name, email, and phone (any country, 7–15 digits); ticket quantity and stock; card number (13–19 digits), expiry date not in the past, CVV (3–4 digits), and postal codes (any country, 3–10 characters). Each form shows its result in a message under the fields. |
| [app.js](src/03_js/app.js) | Client-side logic | Checks ticket availability on submit (ticket type chosen, whole-number quantity, per-order max of 10, sold-out and remaining-inventory checks). Checks user info (name, email, and a 7–15 digit phone number from any country) and payment info (card number, expiry date, CVV, and 3–10 character postal codes from any country). Copies the mailing address into the billing fields when the checkbox is ticked. Holds the data for all 5 events, builds the event and artist cards, reads the chosen event from the checkout link, shows that event's prices (20% higher for 3+ main artists) with a running total, and tracks ticket stock per event. |
| [styles.css](src/02_css/styles.css) | Shared stylesheet | Dark textured background with a black-and-white theme matching the logo banner. One card per form, white buttons, and a white focus ring on fields. Bebas Neue headings and Courier Prime text. Looping marquee animation with reduced-motion support, fluid base font size, and a mobile layout for narrow screens. |
| [backend.js](backend/backend.js) | Week 8 local backend | Three business rules: no tickets for past or sold-out events; 1–10 tickets per order and no more than what is left; 20% higher prices for events with 3 or more main artists. `processTicketOrder` receives one order and checks the input before applying the rules. Not connected to the website yet. |
| [test-backend.js](backend/test-backend.js) | Week 8 backend tests | 13 tests: 2 valid, 6 invalid, and 5 boundary cases. Run with `node backend/test-backend.js`. |

## VI. Ongoing Development Progress

Milestone 2 focuses on improving the Backyard Live Concert Ticketing System by adding JavaScript validation, updating the ticket purchase forms, and improving the overall user experience.

### Features Added or Updated

- **Event Selection:** Updated the event form so customers select an artist before choosing an available date.
- **Ticket Availability:** Added JavaScript checks for ticket quantity, ticket type, the maximum of 10 tickets per purchase, and available inventory.
- **Payment Validation:** Added JavaScript checks for card number format, expiration date, and CVV.
- **Billing and Mailing Addresses:** Added separate address fields and a checkbox that allows customers to use the same address for both.
- **Postal Code Validation:** Added a rule requiring postal codes to contain 3–10 characters using letters, numbers, spaces, or hyphens.
- **Website Design:** Continued improving the layout and event imagery to make the website easier to navigate.

### Current Project Status

The project currently uses HTML for the page structure, CSS for styling, and JavaScript for client-side validation and ticket availability checks. Ticket inventory values are currently placeholders. Payment validation checks the format of the information entered but does not process actual payments. The team is continuing to test the forms and integrate the Milestone 2 updates into the shared project.

## VII. Team Members

| Name | Role |
|--------------------|-----------------------------|
| Caitlin Sebastian | Requirements & Product Lead |
| Lorenzo De Villa | UI & Accessibility Lead |
| Miguel Santiago | JavaScript & Logic Lead |
| Stephen Ventanilla | Git & Integration Lead |
| Subhan Chaipiwala | Documentation Lead |
