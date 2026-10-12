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
| [Workflow Diagram v1](docs/03-system-design/workflow-v1.docx) | Step-by-step flow of the purchase across the four forms, with decision points and failure paths. |
| [Workflow Diagram v2](docs/03-system-design/workflow-v2.docx) | Revised version of the transaction workflow diagram. |
| [State Model](docs/03-system-design/state-model-v1.docx) | The states an order moves through and what triggers each change. |
| [Data Dictionary](docs/03-system-design/data-dictionary.docx) | Every data field with its meaning, type, source, rules, and an example. |
| [Architecture v1](docs/03-system-design/architecture-v1.docx) | How the system splits into presentation, application, and data tiers, with brief responsibility notes and the main failure path. |
| [Architecture v2](docs/03-system-design/architecture-v2.docx) | Revised three-tier architecture diagram. Responsibility notes and exception paths now live in their own documents. |
| [Responsibility Notes](docs/03-system-design/responsibility-notes.docx) | What each tier (presentation, application, data) owns and does, and what it must not do. |
| [Exception Paths](docs/03-system-design/exception-paths.docx) | The 11 known failure points (E1–E11), which ones end the transaction, and how the system recovers from each. |

## IV. Repository Structure

```
├── README.md
├── primary.html            # Working copy: all new changes go here
├── css/
│   └── styles.css          # Shared stylesheet for all pages
├── js/
│   └── app.js              # Client-side form logic
├── pages/                  # Dated snapshots of primary.html, one per class session / milestone
├── images/
│   ├── event-images/       # Event banner images
│   ├── app-background.jpg
│   └── backyard_live_logo.png
└── docs/
    ├── 01-project-foundation/
    ├── 02-project-requirements/
    └── 03-system-design/
```

### Workflow

1. Make all new HTML changes in `primary.html`.
2. When a session or milestone is finished, copy `primary.html` into `pages/` with a dated name (for example `oct12_session1_practice.html`).
3. In the copy, change `css/`, `js/`, and `images/` paths to `../css/`, `../js/`, and `../images/`, since the file now lives one folder down.
4. Add the new page to the Development Progress table below.

Every page links to the shared `css/styles.css` and `js/app.js`.

## V. Development Progress

| File | Stage | Progress Made |
|---|---|---|
| [primary.html](primary.html) | Current working file | Latest version of the site (currently matches the Oct 5 page). All new changes start here. |
| [sep14_session1_practice.html](pages/sep14_session1_practice.html) | Semantic HTML basics | Built the page skeleton with `header`, `main`, `section`, and `footer`. Added the page title and a written description of the ticket purchase process. No forms or styling yet. |
| [sep16_session2_practice.html](pages/sep16_session2_practice.html) | Forms and native constraints | Added the four ticket purchase forms: Choose Event, User Info, Choosing Ticket Type, and Payment Processing. Each form uses a `fieldset`, `legend`, labels tied to inputs, dropdowns, `required` fields, and its own submit button. Still unstyled. |
| [sep21_session1_practice.html](pages/sep21_session1_practice.html) | Styling and data dictionary alignment | Linked the external `styles.css` and Google Fonts. Added the logo header, the looping event image banner, and a visually hidden `h1` for screen readers. Renamed form fields to match the data dictionary and corrected input types (`tel` for phone, `month` for card expiry, numeric text inputs with length limits for card number and CVV). |
| [sep27_milestone2.html](pages/sep27_milestone2.html) | Milestone 2 submission | Final static client-side interface: complete HTML structure plus external CSS, with responsive behavior and the fluid font sizing. JavaScript is not part of this milestone. |
| [oct5_session1_practice.html](pages/oct5_session1_practice.html) | JavaScript validation | Linked `app.js`. Added mailing address fields, split billing address into street, city, state, and ZIP, added a "billing same as mailing" checkbox, and an on-page message under the ticket form. |
| [app.js](js/app.js) | Client-side logic | Checks ticket availability on submit (ticket type chosen, whole-number quantity, per-order max of 10, sold-out and remaining-inventory checks) and copies the mailing address into the billing fields when the checkbox is ticked. Inventory values are placeholders for now. |
| [styles.css](css/styles.css) | Shared stylesheet | Dark textured background, transparent forms, custom fonts (Bebas Neue and Courier), looping marquee animation with reduced-motion support, fluid base font size, and a mobile layout for narrow screens. |

## VI. Team Members

| Name | Role |
|--------------------|-----------------------------|
| Caitlin Sebastian | Requirements & Product Lead |
| Lorenzo De Villa | UI & Accessibility Lead |
| Miguel Santiago | JavaScript & Logic Lead |
| Stephen Ventanilla | Git & Integration Lead |
| Subhan Chaipiwala | Documentation Lead |
