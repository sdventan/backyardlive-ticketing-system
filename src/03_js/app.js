// ============================================================================
// API Gateway Invoke URL
// Paste the Invoke URL from API Gateway > your HTTP API > Stages > $default.
// Keep the quotes and leave off the "/" at the end, for example:
//   const CLOUD_API_URL = "https://abc123xyz.execute-api.us-east-1.amazonaws.com";
// ============================================================================

const CLOUD_API_URL = "https://8kyn76l63c.execute-api.us-east-1.amazonaws.com";

// Which backend the website talks to:
//   - opened from the local Express server (npm start, http://localhost:3371): that server's API
//   - opened anywhere else (the Amplify site): the AWS API above
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const API_BASE_URL = IS_LOCAL ? window.location.origin : CLOUD_API_URL;

// True once a real URL is set above (or the page comes from the local server)
function apiIsConnected() {
  return /^https?:\/\//.test(API_BASE_URL);
}


// ============================================================================
// Events & Artists Data with Ticket Stock
// ============================================================================

const BASE_PRICES = {
  general: 200,
  premium: 500,
  vip: 1000
};

const DEFAULT_EVENTS = [
  {
    id: "evt-halloween",
    name: "Halloween",
    dateTime: "2026-10-30T19:00",
    displayDate: "Fri, Oct 30, 2026",
    mainArtists: ["Zack Tabudlo", "Janine Teñoso"],
    sideArtists: ["Paseo", "18 Mins", "Zest-o"],
    image: "src/04_images/event-images/event1.png",
    stock: { general: 100, premium: 50, vip: 20 }
  },
  {
    id: "evt-thanksgiving",
    name: "Thanksgiving",
    dateTime: "2026-11-28T19:00",
    displayDate: "Sat, Nov 28, 2026",
    mainArtists: ["Dionela", "Adie"],
    sideArtists: ["18 Mins", "Zest-o", "Halina"],
    image: "src/04_images/event-images/event2.png",
    stock: { general: 100, premium: 50, vip: 20 }
  },
  {
    id: "evt-christmas",
    name: "Christmas",
    dateTime: "2026-12-24T19:00",
    displayDate: "Thu, Dec 24, 2026",
    mainArtists: ["Adie", "Janine Teñoso"],
    sideArtists: ["Zest-o", "Paseo", "Halina"],
    image: "src/04_images/event-images/event3.png",
    stock: { general: 100, premium: 50, vip: 20 }
  },
  {
    id: "evt-newyear",
    name: "New Year",
    dateTime: "2026-12-30T19:00",
    displayDate: "Wed, Dec 30, 2026",
    mainArtists: ["Zack Tabudlo", "Dionela"],
    sideArtists: ["18 Mins", "Zest-o", "Halina"],
    image: "src/04_images/event-images/event4.png",
    stock: { general: 100, premium: 50, vip: 20 }
  },
  {
    id: "evt-valentines",
    name: "Valentine's Day",
    dateTime: "2027-02-14T19:00",
    displayDate: "Sun, Feb 14, 2027",
    mainArtists: ["Zack Tabudlo", "Janine Teñoso", "Dionela", "Adie"],
    sideArtists: ["Paseo"],
    image: "src/04_images/event-images/event5.png",
    stock: { general: 100, premium: 50, vip: 20 }
  }
];

function getEvents() {
  const saved = localStorage.getItem("backyard_events");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Could not parse saved events", e);
    }
  }
  localStorage.setItem("backyard_events", JSON.stringify(DEFAULT_EVENTS));
  return DEFAULT_EVENTS;
}

function saveEvents(eventsList) {
  localStorage.setItem("backyard_events", JSON.stringify(eventsList));
}


// ============================================================================
// Pricing & Availability Logic
// ============================================================================

const maxTicketsAllowed = 10;
const headlinerMinMainArtists = 3;
const headlinerMarkup = 0.2;

function isEventSoldOut(event) {
  const total = (event.stock.general || 0) + (event.stock.premium || 0) + (event.stock.vip || 0);
  return total <= 0;
}

function getTicketPrices(event) {
  const isHeadliner = event.mainArtists && event.mainArtists.length >= headlinerMinMainArtists;
  const multiplier = isHeadliner ? (1 + headlinerMarkup) : 1.0;

  return {
    isHeadliner: isHeadliner,
    general: Math.round(BASE_PRICES.general * multiplier),
    premium: Math.round(BASE_PRICES.premium * multiplier),
    vip: Math.round(BASE_PRICES.vip * multiplier)
  };
}

function calculateTotal(event, ticketType, quantity) {
  const prices = getTicketPrices(event);
  const unitPrice = prices[ticketType] || 0;
  return {
    unitPrice: unitPrice,
    total: unitPrice * quantity
  };
}

// Quantity rules that don't depend on the ticket type: a whole number from 1 to 10
function checkQuantity(quantity) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, message: "Enter a whole number of 1 or more." };
  }
  if (quantity > maxTicketsAllowed) {
    return {
      ok: false,
      message: `You can buy at most ${maxTicketsAllowed} tickets per purchase.`
    };
  }
  return { ok: true, message: "" };
}

function checkAvailability(event, quantity, ticketType) {
  if (!ticketType || !Object.hasOwn(BASE_PRICES, ticketType)) {
    return { ok: false, message: "Please choose a ticket type." };
  }

  const quantityCheck = checkQuantity(quantity);
  if (!quantityCheck.ok) {
    return quantityCheck;
  }

  const available = event.stock[ticketType] || 0;
  if (available === 0) {
    return { ok: false, message: "Sorry, that ticket type is sold out." };
  }
  if (quantity > available) {
    return {
      ok: false,
      message: `Only ${available} ticket(s) left for that type. Please lower your quantity.`
    };
  }
  return { ok: true, message: `${quantity} ticket(s) available. Selection accepted!` };
}


// ============================================================================
// Render Events Grid on events.html
// ============================================================================

function initEventsGrid() {
  const gridContainer = document.querySelector(".card-grid");
  if (!gridContainer || !document.querySelector("header img[alt*='Upcoming Events']")) return;

  const eventsList = getEvents();
  gridContainer.innerHTML = "";

  eventsList.forEach((event) => {
    const soldOut = isEventSoldOut(event);
    const li = document.createElement("li");
    const slug = event.id.replace(/^evt-/, "");
    li.className = `card event-card event-${slug} ${soldOut ? "sold-out" : ""}`;

    const allPerformers = [...event.mainArtists, ...event.sideArtists]
      .map((name) => `<li>${name}</li>`)
      .join("");

    li.innerHTML = `
      <a class="card-link" href="primary.html?eventId=${encodeURIComponent(event.id)}">
        <img src="${event.image}" alt="Poster for ${event.name}">
        <section class="card-body">
          <h3>${event.name}</h3>
          <time datetime="${event.dateTime.slice(0, 10)}">${event.displayDate}</time>
          ${soldOut ? '<p class="sold-out-badge" style="color:red; font-weight:bold; margin:0.5rem 0 0;">Sold Out</p>' : ""}
          <p class="card-label">Performing</p>
          <ul class="performers">
            ${allPerformers}
          </ul>
        </section>
      </a>
    `;

    // Clickable card -> starts checkout unless sold out
    li.querySelector(".card-link").addEventListener("click", (e) => {
      if (soldOut) {
        e.preventDefault();
        alert("Sorry, this event is sold out and checkout is unavailable.");
        return;
      }
      localStorage.setItem("backyard_selected_event", JSON.stringify(event));
    });

    gridContainer.appendChild(li);
  });
}


// ============================================================================
// Render Artists Grid & Multi-Artist Filter on artists.html
// Owner: Miguel
// ============================================================================

let selectedArtistNames = new Set();

function initArtistsPage() {
  const gridContainer = document.querySelector(".card-grid");
  if (!gridContainer || !document.querySelector("header img[alt*='Performing Artists']")) return;

  const allEvents = getEvents();
  gridContainer.innerHTML = "";

  const mainArtists = [
    { name: "Zack Tabudlo", file: "Zack_Tabudlo.png" },
    { name: "Janine Teñoso", file: "Janine_Tenoso.png" },
    { name: "Dionela", file: "Dionela.png" },
    { name: "Adie", file: "Adie.png" }
  ];

  mainArtists.forEach((artist) => {
    const li = document.createElement("li");
    const isSelected = selectedArtistNames.has(artist.name);
    li.className = `card artist-card ${isSelected ? "selected-artist" : ""}`;

    const matchingShows = allEvents
      .filter((e) => e.mainArtists.includes(artist.name) || e.sideArtists.includes(artist.name));

    // Shows for this artist are rendered directly with links to checkout
    const showsHtml = matchingShows
      .map((e) => `
        <li>
          <a href="primary.html?eventId=${encodeURIComponent(e.id)}" class="artist-show-link event-${e.id.replace(/^evt-/, "")}">
            <span>${e.name}</span>
            <time datetime="${e.dateTime.slice(0, 10)}">${e.displayDate.replace(/^[A-Za-z]+,\s*/, "")}</time>
          </a>
        </li>
      `)
      .join("");

    li.innerHTML = `
      <div class="card-link" style="cursor: pointer;">
        <img src="src/04_images/artist-images/${artist.file}" alt="${artist.name}">
        <section class="card-body">
          <h3>${artist.name}</h3>
          <p class="card-label">Performing at (Click card to filter)</p>
          <ul class="artist-shows">
            ${showsHtml}
          </ul>
        </section>
      </div>
    `;

    // Clicking an artist card toggles multi-select filtering
    li.addEventListener("click", (e) => {
      // A show link goes to checkout (the event is in the link), so don't toggle the filter
      if (e.target.closest(".artist-show-link")) {
        return;
      }

      if (selectedArtistNames.has(artist.name)) {
        selectedArtistNames.delete(artist.name);
      } else {
        selectedArtistNames.add(artist.name);
      }

      // Re-render to display filter state
      initArtistsPage();
    });

    gridContainer.appendChild(li);
  });

  // Supporting Artists Card
  const supportingLi = document.createElement("li");
  supportingLi.className = "card supporting-card";
  supportingLi.innerHTML = `
    <div class="card-link">
      <section class="card-body">
        <h3>Supporting Artists</h3>
        <ul class="supporting-names">
          <li>Paseo</li>
          <li>18 Mins</li>
          <li>Zest-o</li>
          <li>Halina</li>
        </ul>
      </section>
    </div>
  `;
  gridContainer.appendChild(supportingLi);

  // Filter banner if artists are selected
  if (selectedArtistNames.size > 0) {
    const filterNotice = document.createElement("li");
    filterNotice.className = "card";
    filterNotice.style.flexBasis = "100%";
    filterNotice.style.padding = "1rem";
    filterNotice.style.textAlign = "center";

    const commonEvents = allEvents.filter((evt) => {
      const lineup = [...evt.mainArtists, ...evt.sideArtists];
      return Array.from(selectedArtistNames).every((name) => lineup.includes(name));
    });

    const artistNamesStr = Array.from(selectedArtistNames).join(" + ");
    if (commonEvents.length > 0) {
      filterNotice.innerHTML = `
        <p><strong>Events featuring all selected artists (${artistNamesStr}):</strong></p>
        <p>${commonEvents.map((e) => `<a href="primary.html?eventId=${e.id}" style="color:#FFF; text-decoration:underline; margin:0 10px;">${e.name} (${e.displayDate})</a>`).join(" | ")}</p>
      `;
    } else {
      filterNotice.innerHTML = `<p>No events found featuring all selected artists (${artistNamesStr}).</p>`;
    }
    gridContainer.prepend(filterNotice);
  }
}


// ============================================================================
// Checkout: Show the Event Chosen on the Events or Artists Page
// - The event comes from the link, e.g. primary.html?eventId=evt-halloween
// ============================================================================

function getEventFromUrl() {
  const eventId = new URLSearchParams(window.location.search).get("eventId");
  return getEvents().find((e) => e.id === eventId) || null;
}

function initCheckoutEvent() {
  const checkoutForms = document.querySelector("#checkoutForms");
  const noEventMessage = document.querySelector("#noEventMessage");
  if (!checkoutForms || !noEventMessage) return;

  const selectedEvent = getEventFromUrl();

  // No tickets for a missing, past, or sold-out event (same rule as the backend)
  let problem = "";
  if (!selectedEvent) {
    problem = "Please choose an event first";
  } else if (new Date(selectedEvent.dateTime) <= new Date()) {
    problem = "That event has already happened";
  } else if (isEventSoldOut(selectedEvent)) {
    problem = "Sorry, that event is sold out";
  }

  if (problem) {
    localStorage.removeItem("backyard_selected_event");
    noEventMessage.querySelector("h2").textContent = problem;
    noEventMessage.hidden = false;
    return;
  }

  localStorage.setItem("backyard_selected_event", JSON.stringify(selectedEvent));

  const prices = getTicketPrices(selectedEvent);
  const poster = document.querySelector("#eventPoster");
  const date = document.querySelector("#eventDate");

  poster.src = selectedEvent.image;
  poster.alt = `Poster for ${selectedEvent.name}`;
  document.querySelector("#eventName").textContent = selectedEvent.name;
  date.dateTime = selectedEvent.dateTime.slice(0, 10);
  date.textContent = selectedEvent.displayDate;
  document.querySelector("#eventPricing").textContent = prices.isHeadliner
    ? "Headliner Show: 20% Higher Ticket Prices"
    : "Standard Ticket Prices";
  document.querySelector("#eventLineup").innerHTML = [...selectedEvent.mainArtists, ...selectedEvent.sideArtists]
    .map((name) => `<li>${name}</li>`)
    .join("");
  document.querySelector("#eventId").value = selectedEvent.id;

  // Seat map for the Ticket Type step: headliner shows have their own map with higher prices
  const seatMap = document.querySelector("#seatMapImage");
  seatMap.src = prices.isHeadliner
    ? "src/04_images/backyard_live_seatmap_headliner.png"
    : "src/04_images/backyard_live_seatmap_normal.png";
  seatMap.alt = `Venue map with standing zones: VIP ₱${prices.vip.toLocaleString()} (20 people, closest to the stage), ` +
    `Premium ₱${prices.premium.toLocaleString()} (50 people, middle section), ` +
    `General ₱${prices.general.toLocaleString()} (100 people, outer section).`;
  seatMap.addEventListener("load", centerEventCard);

  // Event accent color for the summary title
  document.querySelector("#eventSummary").classList.add(`event-${selectedEvent.id.replace(/^evt-/, "")}`);

  checkoutForms.hidden = false;

  // Keep the right-hand panel centered in the window while a long form scrolls
  centerEventCard();
  window.addEventListener("resize", centerEventCard);
  poster.addEventListener("load", centerEventCard);
}

// Sets where the sticky right-hand panel stops so it sits in the middle of the window.
// If the panel is taller than the window, it sticks 32px from the top instead.
function centerEventCard() {
  const panel = document.querySelector(".checkout-event");
  if (!panel) return;

  const top = Math.max(32, (window.innerHeight - panel.offsetHeight) / 2);
  panel.style.top = `${Math.round(top)}px`;
}


// ============================================================================
// Checkout Steps: one form at a time
// 1. User Info (event card) -> 2. Ticket Type (seat map) -> 3. Payment (event card)
// ============================================================================

function showCheckoutStep(step) {
  const eventCard = document.querySelector("#eventSummary");
  const seatMap = document.querySelector("#seatMapPanel");
  if (!eventCard || !seatMap) return; // older pages show every form at once

  const forms = [
    document.querySelector("#userInfoForm"),
    document.querySelector("#ticketForm"),
    document.querySelector("#paymentForm")
  ];

  forms.forEach((form, i) => {
    form.hidden = i !== step - 1;
  });

  // The seat map shows while choosing tickets; the event card shows otherwise
  seatMap.hidden = step !== 2;
  eventCard.hidden = step === 2;
  centerEventCard();

  // Start the new step at the top, with the cursor in its first field
  document.querySelector("#checkoutForms").scrollIntoView({ block: "start" });
  forms[step - 1].querySelector("input, select").focus({ preventScroll: true });
}

// Back buttons return to the step named in data-back-to
document.querySelectorAll(".back-button").forEach((button) => {
  button.addEventListener("click", () => {
    showCheckoutStep(Number(button.dataset.backTo));
  });
});


// ============================================================================
// TASK 22: Display Price Next to Each Ticket Type
// ============================================================================

function initTicketPricesDisplay() {
  const typeSelect = document.querySelector("#selectedTicketType");
  const storedEvent = JSON.parse(localStorage.getItem("backyard_selected_event") || "null");
  const currentEvent = storedEvent || getEvents()[0];
  if (!currentEvent) return;

  const prices = getTicketPrices(currentEvent);

  const generalPriceEl = document.querySelector("#priceGeneral");
  const premiumPriceEl = document.querySelector("#pricePremium");
  const vipPriceEl = document.querySelector("#priceVIP");

  if (generalPriceEl) generalPriceEl.textContent = `₱${prices.general.toLocaleString()}`;
  if (premiumPriceEl) premiumPriceEl.textContent = `₱${prices.premium.toLocaleString()}`;
  if (vipPriceEl) vipPriceEl.textContent = `₱${prices.vip.toLocaleString()}`;

  if (typeSelect) {
    Array.from(typeSelect.options).forEach((opt) => {
      const val = opt.value.toLowerCase();
      if (val === "general") opt.textContent = `General Admission (₱${prices.general.toLocaleString()})`;
      if (val === "premium") opt.textContent = `Premium (₱${prices.premium.toLocaleString()})`;
      if (val === "vip") opt.textContent = `VIP (₱${prices.vip.toLocaleString()})`;
    });
  }
}


// ============================================================================
// Form Messages: red for errors, green for success
// ============================================================================

function showFormMessage(messageEl, text, ok) {
  messageEl.textContent = text;
  messageEl.classList.toggle("is-error", !ok);
  messageEl.classList.toggle("is-success", ok);
}

function clearFormMessage(messageEl) {
  messageEl.textContent = "";
  messageEl.classList.remove("is-error", "is-success");
}

// Payment only goes through after User Info and Ticket Type were each accepted.
// Editing either form again means it has to be submitted again.
let userInfoAccepted = false;
let ticketsAccepted = false;


// ============================================================================
// Ticket Form Handling
// ============================================================================

const ticketForm = document.querySelector("#ticketForm");
const quantityInput = document.querySelector("#numOfTicketsBuy");
const typeSelect = document.querySelector("#selectedTicketType");
const ticketMessage = document.querySelector("#ticketMessage");

function handleTicketSubmit(event) {
  event.preventDefault();
  const storedEvent = JSON.parse(localStorage.getItem("backyard_selected_event") || "null") || getEvents()[0];
  const quantity = Number(quantityInput.value);
  const ticketType = typeSelect.value;

  // Refresh the total first, in case the fields were filled without typing (e.g. autofill)
  updateTicketTotal();

  const result = checkAvailability(storedEvent, quantity, ticketType);
  showFormMessage(ticketMessage, result.message, result.ok);
  ticketsAccepted = result.ok;

  if (result.ok) {
    localStorage.setItem("backyard_order_data", JSON.stringify({ ticketType, quantity }));
    initOrderSummary(); // Keep summary in sync immediately
    showCheckoutStep(3);
  }
}

// Checks the ticket choice as the customer types or picks a ticket type:
// shows an error right away, or the total once the choice is valid
function updateTicketTotal() {
  const ticketTotal = document.querySelector("#ticketTotal");
  const storedEvent = JSON.parse(localStorage.getItem("backyard_selected_event") || "null");
  if (!ticketTotal || !storedEvent) return;

  const quantity = Number(quantityInput.value);
  const ticketType = typeSelect.value;

  // Nothing typed yet: no total and no message
  if (quantityInput.value.trim() === "") {
    ticketTotal.textContent = "";
    clearFormMessage(ticketMessage);
    return;
  }

  // Before a ticket type is picked, only the 1-10 rule can be checked
  const result = ticketType
    ? checkAvailability(storedEvent, quantity, ticketType)
    : checkQuantity(quantity);

  if (!result.ok) {
    ticketTotal.textContent = "";
    showFormMessage(ticketMessage, result.message, false);
    return;
  }

  clearFormMessage(ticketMessage);

  if (!ticketType) {
    ticketTotal.textContent = "";
    return;
  }

  const pricing = calculateTotal(storedEvent, ticketType, quantity);
  ticketTotal.textContent = `Total: ₱${pricing.total.toLocaleString("en-US")}`;
  showFormMessage(ticketMessage, `✓ ${quantity} ticket(s) available.`, true);
}

if (ticketForm) {
  ticketForm.addEventListener("submit", handleTicketSubmit);
  quantityInput.addEventListener("input", updateTicketTotal);
  typeSelect.addEventListener("change", updateTicketTotal);
  ticketForm.addEventListener("input", () => { ticketsAccepted = false; });
}


// ============================================================================
// Order Summary Before Payment
// ============================================================================

function initOrderSummary() {
  const summaryContainer = document.querySelector("#orderSummary") || document.querySelector(".order-summary");
  if (!summaryContainer) return;

  const event = JSON.parse(localStorage.getItem("backyard_selected_event") || "null") || getEvents()[0];
  const orderData = JSON.parse(localStorage.getItem("backyard_order_data") || "null");

  const ticketType = (orderData && orderData.ticketType) ? orderData.ticketType : "general";
  const quantity = (orderData && orderData.quantity) ? Number(orderData.quantity) : 1;
  const lineup = [...event.mainArtists, ...event.sideArtists].join(", ");
  const priceInfo = calculateTotal(event, ticketType, quantity);

  summaryContainer.innerHTML = `
    <div class="summary-box" style="background: rgba(255,255,255,0.08); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="margin-top: 0;">Order Summary</h3>
      <p><strong>Event:</strong> ${event.name}</p>
      <p><strong>Date & Time:</strong> ${event.displayDate}</p>
      <p><strong>Performers:</strong> ${lineup}</p>
      <p><strong>Ticket Type:</strong> ${ticketType.toUpperCase()}</p>
      <p><strong>Quantity:</strong> ${quantity}</p>
      <p><strong>Total:</strong> ₱${priceInfo.total.toLocaleString("en-US")}</p>
    </div>
  `;
}


// ============================================================================
// Billing / Mailing Address "Same As" Checkboxes
// ============================================================================

const billingSameAsMailing = document.querySelector("#billingSameAsMailing");
const mailingAddress = document.querySelector("#userMailingAddress");
const mailingCity = document.querySelector("#userMailingAddCity");
const mailingState = document.querySelector("#userMailingAddState");
const mailingZip = document.querySelector("#userMailingAddZip");

const billingAddress = document.querySelector("#billingAddress");
const billingCity = document.querySelector("#billingAddCity");
const billingState = document.querySelector("#billingAddState");
const billingZip = document.querySelector("#billingAddZip");

if (billingSameAsMailing) {
  billingSameAsMailing.addEventListener("change", function () {
    if (billingSameAsMailing.checked) {
      billingAddress.value = mailingAddress.value;
      billingCity.value = mailingCity.value;
      billingState.value = mailingState.value;
      billingZip.value = mailingZip.value;
    } else {
      billingAddress.value = "";
      billingCity.value = "";
      billingState.value = "";
      billingZip.value = "";
    }
  });
}

// Checkout page: billing address comes first, so this copies billing into mailing.
// (The older dated pages in src/01_html still use the checkbox above.)
const mailingSameAsBilling = document.querySelector("#mailingSameAsBilling");
const billingFields = [billingAddress, billingCity, billingState, billingZip];
const mailingFields = [mailingAddress, mailingCity, mailingState, mailingZip];

// While the box is checked, the mailing fields are greyed out and copy the billing fields
function syncMailingWithBilling() {
  const same = mailingSameAsBilling.checked;

  // Grey out the mailing labels too, not just the fields
  document.querySelector("#mailingAddressFields").classList.toggle("is-disabled", same);

  mailingFields.forEach((field, i) => {
    field.disabled = same;
    if (same) {
      field.value = billingFields[i].value;
    }
    if (document.querySelector("#checkoutForms")) {
      clearFieldStatus(field);
    }
  });
}

if (mailingSameAsBilling) {
  mailingSameAsBilling.addEventListener("change", function () {
    // Unchecking gives back empty mailing fields to fill in
    if (!mailingSameAsBilling.checked) {
      mailingFields.forEach((field) => {
        field.value = "";
      });
    }
    syncMailingWithBilling();
  });

  // Keep the copy up to date if the billing address is edited after checking the box
  billingFields.forEach((field) => {
    field.addEventListener("input", function () {
      if (mailingSameAsBilling.checked) {
        syncMailingWithBilling();
      }
    });
  });
}


// ============================================================================
// User Info Validation (International Phone: 7-15 digits)
// ============================================================================

const userInfoForm = document.querySelector("#userInfoForm");
const userInfoMessage = document.querySelector("#userInfoMessage");

function checkUserInfo(name, email, phone, countryCode = "") {
  if (name.trim().length < 2) {
    return { ok: false, message: "Please enter your full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { ok: false, message: "Please enter a valid email, like name@example.com." };
  }
  // Spaces, dashes, and parentheses are allowed and not counted
  const phoneDigits = phone.replace(/[\s\-()]/g, "");

  if (countryCode) {
    // With a country code picked: the number itself is 6-14 digits,
    // and code + number is at most 15 digits (the international maximum)
    const codeDigits = countryCode.replace(/\D/g, "");
    if (!/^\d{6,14}$/.test(phoneDigits) || codeDigits.length + phoneDigits.length > 15) {
      return { ok: false, message: "Please enter a valid phone number (numbers only, 6 to 14 digits)." };
    }
  } else if (!/^\+?\d{7,15}$/.test(phoneDigits)) {
    // Older pages without the dropdown: optional +, then 7-15 digits
    return { ok: false, message: "Please enter a phone number with 7 to 15 digits." };
  }
  return { ok: true, message: "User info accepted!" };
}

function handleUserInfoSubmit(event) {
  event.preventDefault();

  // Same checks as the live ones; marks every field that still needs fixing
  if (document.querySelector("#checkoutForms") && !checkFormFields(userInfoForm)) {
    showFormMessage(userInfoMessage, "Please fix the fields marked in red.", false);
    userInfoAccepted = false;
    return;
  }
  // The country code dropdown sits beside the number (older pages don't have it)
  const countryCode = document.querySelector("#userPhoneCountry");
  const phoneNumber = document.querySelector("#userPhoneNumber").value;

  const result = checkUserInfo(
    document.querySelector("#userName").value,
    document.querySelector("#userEmailAddress").value,
    phoneNumber,
    countryCode ? countryCode.value : ""
  );
  showFormMessage(userInfoMessage, result.message, result.ok);
  userInfoAccepted = result.ok;

  if (result.ok) {
    showCheckoutStep(2);
  }
}

if (userInfoForm) {
  userInfoForm.addEventListener("submit", handleUserInfoSubmit);
  userInfoForm.addEventListener("input", () => { userInfoAccepted = false; });
}


// ============================================================================
// Payment Validation, Final Stock Check & Order Confirmation
// ============================================================================

const paymentForm = document.querySelector("#paymentForm");
const paymentMessage = document.querySelector("#paymentMessage");

function isValidPostalCode(postalCode) {
  return /^[A-Za-z0-9 -]{3,10}$/.test(postalCode.trim());
}

function checkPayment(payment, today = new Date()) {
  if (payment.cardName.trim().length < 2) {
    return { ok: false, message: "Please enter the name on the card." };
  }
  const cardDigits = payment.cardNumber.replace(/[\s-]/g, "");
  if (!/^\d{13,19}$/.test(cardDigits)) {
    return { ok: false, message: "Card number must be 13 to 19 digits." };
  }
  // MM/YY like on the card (the older pages' month picker gives YYYY-MM)
  let expiryYear;
  let expiryMonth;
  const cardStyle = payment.cardExpiryDate.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  const monthPicker = payment.cardExpiryDate.match(/^(\d{4})-(\d{2})$/);

  if (cardStyle) {
    expiryMonth = Number(cardStyle[1]);
    expiryYear = 2000 + Number(cardStyle[2]);
  } else if (monthPicker) {
    expiryYear = Number(monthPicker[1]);
    expiryMonth = Number(monthPicker[2]);
  } else {
    return { ok: false, message: "Please enter the expiry date as MM/YY, like 07/30." };
  }

  const expiryMonths = expiryYear * 12 + expiryMonth;
  const currentMonths = today.getFullYear() * 12 + (today.getMonth() + 1);

  if (expiryMonths < currentMonths) {
    return { ok: false, message: "This card has expired." };
  }
  if (!/^\d{3,4}$/.test(payment.cvvNumber)) {
    return { ok: false, message: "CVV must be 3 or 4 digits." };
  }
  if (payment.mailingZip.trim() !== "" && !isValidPostalCode(payment.mailingZip)) {
    return {
      ok: false,
      message: "Mailing postal code must be 3 to 10 letters, numbers, spaces, or hyphens."
    };
  }
  if (!isValidPostalCode(payment.billingZip)) {
    return {
      ok: false,
      message: "Billing postal code must be 3 to 10 letters, numbers, spaces, or hyphens."
    };
  }
  return { ok: true, message: "Payment info accepted!" };
}

// Sends the customer back to a step that still needs submitting, with a message there
function sendBackToStep(step, messageEl, message) {
  showCheckoutStep(step);
  showFormMessage(messageEl, message, false);
}

async function handlePaymentSubmit(event) {
  event.preventDefault();

  // The earlier forms have to be accepted first (skipped on older pages without them)
  if (userInfoForm && !userInfoAccepted) {
    sendBackToStep(1, userInfoMessage, "Please submit your user info again before paying.");
    return;
  }

  if (ticketForm && !ticketsAccepted) {
    sendBackToStep(2, ticketMessage, "Please submit your ticket selection again before paying.");
    return;
  }

  // Same checks as the live ones; marks every field that still needs fixing
  if (document.querySelector("#checkoutForms") && !checkFormFields(paymentForm)) {
    showFormMessage(paymentMessage, "Please fix the fields marked in red.", false);
    return;
  }

  // Validate payment fields
  const result = checkPayment({
    cardName: document.querySelector("#cardName").value,
    cardNumber: document.querySelector("#cardNumber").value,
    cardExpiryDate: document.querySelector("#cardExpiryDate").value,
    cvvNumber: document.querySelector("#cvvNumber").value,
    mailingZip: mailingZip ? mailingZip.value : "",
    billingZip: billingZip ? billingZip.value : ""
  });

  if (!result.ok) {
    showFormMessage(paymentMessage, result.message, false);
    return;
  }

  // Check stock again when the user pays
  const storedEvent = JSON.parse(localStorage.getItem("backyard_selected_event") || "null");
  const orderData = JSON.parse(localStorage.getItem("backyard_order_data") || "null");

  if (!storedEvent || !orderData) {
    showFormMessage(paymentMessage, "Please choose your tickets before paying.", false);
    return;
  }

  const allEvents = getEvents();
  const liveEvent = allEvents.find((e) => e.id === storedEvent.id);

  if (!liveEvent || liveEvent.stock[orderData.ticketType] < orderData.quantity) {
    showFormMessage(paymentMessage, "Payment failed: This ticket type just sold out. Please select another event.", false);
    return;
  }

  if (!apiIsConnected()) {
    showFormMessage(paymentMessage, "The order system isn't connected yet. Paste the API Invoke URL at the top of app.js.", false);
    return;
  }

  // Only the order and contact details go to the server. Card details never leave the page.
  const country = document.querySelector("#userPhoneCountry");
  const order = {
    eventId: liveEvent.id,
    ticketType: orderData.ticketType,
    quantity: orderData.quantity,
    customerName: document.querySelector("#userName").value.trim(),
    customerEmail: document.querySelector("#userEmailAddress").value.trim(),
    customerPhone: `${country ? country.value : ""} ${document.querySelector("#userPhoneNumber").value.trim()}`.trim()
  };

  // Stop double clicks from saving the order twice
  const submitButton = paymentForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  showFormMessage(paymentMessage, "Saving your order...", true);

  let saved;
  try {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });
    saved = await response.json();
  } catch (error) {
    // Network down, wrong URL, or CORS not set up in API Gateway
    submitButton.disabled = false;
    showFormMessage(paymentMessage, "We couldn't reach the order system. Please check your connection and try again.", false);
    return;
  }

  submitButton.disabled = false;

  // Only show a confirmation number the server says it actually saved
  if (!saved.success || !saved.persisted || !saved.transactionId) {
    showFormMessage(paymentMessage, saved.message || "Your order could not be saved. Please try again.", false);
    return;
  }

  // Keep this browser's ticket counts in step with the sale
  liveEvent.stock[orderData.ticketType] -= orderData.quantity;
  saveEvents(allEvents);

  localStorage.setItem("backyard_confirmed_order", JSON.stringify({
    transactionId: saved.transactionId,
    eventName: liveEvent.name,
    ticketType: orderData.ticketType,
    quantity: orderData.quantity,
    total: saved.total
  }));

  clearFormMessage(paymentMessage);
  showConfirmation(saved.transactionId, liveEvent.name, saved.total);
}

if (paymentForm) {
  paymentForm.addEventListener("submit", handlePaymentSubmit);
}


// ============================================================================
// Order Confirmation
// ============================================================================

const confirmationPanel = document.querySelector("#confirmationPanel");
const confirmationNumber = document.querySelector("#confirmationNumber");
const copyMessage = document.querySelector("#copyMessage");

function formatPeso(amount) {
  return `₱${Number(amount).toLocaleString("en-PH")}`;
}

// Swaps the payment form for the confirmation number
function showConfirmation(transactionId, eventName, total) {
  if (!confirmationPanel) return;

  confirmationNumber.textContent = transactionId;
  document.querySelector("#confirmationDetails").textContent = `${eventName}, total paid ${formatPeso(total)}.`;
  copyMessage.textContent = "Click the number to copy it.";

  // Find My Order opens the lookup page with this number already filled in
  const findOrderLink = document.querySelector("#findOrderLink");
  if (findOrderLink) findOrderLink.href = `orders.html?id=${encodeURIComponent(transactionId)}`;

  paymentForm.hidden = true;
  confirmationPanel.hidden = false;

  confirmationPanel.scrollIntoView({ block: "start" });
}

// Clicking the confirmation number copies it
async function copyConfirmationNumber() {
  try {
    await navigator.clipboard.writeText(confirmationNumber.textContent);
    copyMessage.textContent = "✓ Copied!";
  } catch (error) {
    // Some browsers block the clipboard: select the number and try the older copy command,
    // otherwise leave it selected so it can be copied by hand
    window.getSelection().selectAllChildren(confirmationNumber);
    const copied = document.execCommand && document.execCommand("copy");
    copyMessage.textContent = copied ? "✓ Copied!" : "Press Ctrl+C (or ⌘+C) to copy.";
  }
}

if (confirmationNumber) {
  confirmationNumber.addEventListener("click", copyConfirmationNumber);
}


// ============================================================================
// Find My Order (GET /api/orders/{transactionId})
// ============================================================================

const TICKET_TYPE_NAMES = { general: "General Admission", premium: "Premium", vip: "VIP" };

// Shape of every confirmation number: ORD- then the ID from the server (letters, digits, dashes)
function checkConfirmationNumber(value) {
  const text = value.trim().replace(/^ord-/i, "ORD-");
  if (text === "") return { ok: false, text, message: "Please enter your confirmation number." };
  if (!/^ORD-[A-Za-z0-9-]{6,}$/.test(text)) {
    return { ok: false, text, message: "Confirmation numbers start with ORD-, like ORD-0a8d30ef-c4aa-…" };
  }
  return { ok: true, text, message: "" };
}

async function handleOrderLookup(event) {
  if (event) event.preventDefault();

  const input = document.querySelector("#lookupTransactionId");
  const message = document.querySelector("#lookupMessage");
  const resultList = document.querySelector("#lookupResult");
  resultList.hidden = true;

  const check = checkConfirmationNumber(input.value);
  input.value = check.text;
  if (!check.ok) {
    showFormMessage(message, check.message, false);
    return;
  }

  if (!apiIsConnected()) {
    showFormMessage(message, "The order system isn't connected yet. Paste the API Invoke URL at the top of app.js.", false);
    return;
  }

  showFormMessage(message, "Looking up your order...", true);

  let result;
  try {
    const response = await fetch(`${API_BASE_URL}/api/orders/${encodeURIComponent(check.text)}`);
    result = await response.json();
  } catch (error) {
    showFormMessage(message, "We couldn't reach the order system. Please check your connection and try again.", false);
    return;
  }

  // Not found and other errors show the server's own message; nothing is made up
  if (!result.success || !result.transaction) {
    showFormMessage(message, result.message || "We couldn't find that order.", false);
    return;
  }

  const order = result.transaction;
  const fill = (id, text) => { document.querySelector(id).textContent = text; };
  fill("#lookupId", order.transactionId);
  fill("#lookupStatus", order.status);
  fill("#lookupEvent", order.eventName);
  fill("#lookupEventDate", new Date(order.eventDate).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }));
  fill("#lookupTickets", `${order.quantity} × ${TICKET_TYPE_NAMES[order.ticketType] || order.ticketType}`);
  fill("#lookupUnitPrice", `${formatPeso(order.unitPrice)}${order.priceTier === "headliner" ? " (headliner +20%)" : ""}`);
  fill("#lookupTotal", formatPeso(order.total));
  fill("#lookupName", order.customerName);
  fill("#lookupEmail", order.customerEmail);
  fill("#lookupSubmitted", new Date(order.submittedAt).toLocaleString("en-US"));

  showFormMessage(message, "✓ Order found.", true);
  resultList.hidden = false;
}

function initOrderLookup() {
  const form = document.querySelector("#orderLookupForm");
  if (!form) return;

  form.addEventListener("submit", handleOrderLookup);

  // Coming from the confirmation page: fill in the number and look it up right away
  const id = new URLSearchParams(window.location.search).get("id");
  if (id) {
    document.querySelector("#lookupTransactionId").value = id;
    handleOrderLookup();
  }
}

// Expiry date types like on the card: digits only, with the "/" added automatically (0730 -> 07/30)
const cardExpiryInput = document.querySelector("#cardExpiryDate");

if (cardExpiryInput && cardExpiryInput.type === "text") {
  cardExpiryInput.addEventListener("input", function () {
    const digits = cardExpiryInput.value.replace(/\D/g, "").slice(0, 4);
    cardExpiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });
}


// ============================================================================
// Live Field Checks (User Info + Payment)
// - Each field says if it's incomplete, invalid, or complete as the customer types
// - Submit uses the same checks, so the two never disagree
// ============================================================================

function fieldResult(state, message) {
  return { state: state, message: message };
}

// Letters from any language, plus spaces, periods, hyphens, and apostrophes
function checkNameField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter a name.");
  if (!/^[\p{L} .'-]+$/u.test(text)) return fieldResult("invalid", "Letters only, please.");
  if (text.replace(/[^\p{L}]/gu, "").length < 2) return fieldResult("incomplete", "Please enter the full name.");
  return fieldResult("valid", "Looks good.");
}

function checkEmailField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter your email.");
  if (/\s/.test(text) || (text.match(/@/g) || []).length > 1) return fieldResult("invalid", "No spaces, and only one @.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return fieldResult("incomplete", "Keep going: like name@example.com.");
  return fieldResult("valid", "Looks good.");
}

// Any country: the number is 6-14 digits, and code + number is at most 15 digits
function checkPhoneField(value) {
  const country = document.querySelector("#userPhoneCountry");
  const codeDigits = country ? country.value.replace(/\D/g, "") : "";
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter your phone number.");
  if (/[^\d\s\-()]/.test(text)) return fieldResult("invalid", "Numbers only, please.");

  const digits = text.replace(/\D/g, "");
  if (digits.length < 6) return fieldResult("incomplete", `Keep going: ${digits.length} of at least 6 digits.`);
  if (digits.length > 14 || codeDigits.length + digits.length > 15) return fieldResult("invalid", "Too many digits.");
  return fieldResult("valid", "Looks good.");
}

function checkPaymentMethodField(value) {
  if (value === "") return fieldResult("empty", "Please choose a payment method.");
  return fieldResult("valid", "Looks good.");
}

function checkCardNumberField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter the card number.");
  if (/[^\d\s-]/.test(text)) return fieldResult("invalid", "Numbers only, please.");

  const digits = text.replace(/\D/g, "");
  if (digits.length < 13) return fieldResult("incomplete", `Keep going: ${digits.length} of 13–19 digits.`);
  if (digits.length > 19) return fieldResult("invalid", "At most 19 digits.");
  if (!passesLuhnCheck(digits)) return fieldResult("invalid", "Not a valid card number.");
  return fieldResult("valid", "Looks good.");
}

// The checksum every real card number passes (the Luhn check): double every second
// digit from the right, subtract 9 from anything over 9, and the sum must end in 0
function passesLuhnCheck(digits) {
  let sum = 0;

  [...digits].reverse().forEach((digit, i) => {
    let n = Number(digit);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  });

  return sum % 10 === 0;
}

// MM/YY like on the card; a card works until the end of its expiry month
function checkExpiryField(value, today = new Date()) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter the expiry date.");
  if (!/^\d{0,2}\/?\d{0,2}$/.test(text)) return fieldResult("invalid", "Use MM/YY, like 07/30.");

  const month = text.match(/^(\d{2})/);
  if (month && (Number(month[1]) < 1 || Number(month[1]) > 12)) return fieldResult("invalid", "Month must be 01–12.");
  if (!/^\d{2}\/\d{2}$/.test(text)) return fieldResult("incomplete", "Keep going: MM/YY.");

  const [mm, yy] = text.split("/").map(Number);
  const expiryMonths = (2000 + yy) * 12 + mm;
  const currentMonths = today.getFullYear() * 12 + (today.getMonth() + 1);
  if (expiryMonths < currentMonths) return fieldResult("invalid", "This card has expired.");
  return fieldResult("valid", "Looks good.");
}

function checkCvvField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter the CVV.");
  if (/\D/.test(text)) return fieldResult("invalid", "Numbers only, please.");
  if (text.length < 3) return fieldResult("incomplete", "Keep going: 3 or 4 digits.");
  return fieldResult("valid", "Looks good.");
}

function checkStreetField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter the address.");
  if (text.length < 3) return fieldResult("incomplete", "Please enter the full address.");
  return fieldResult("valid", "Looks good.");
}

// City and state/province: letters only (spaces, periods, hyphens, and apostrophes are fine)
function checkPlaceField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "This field is required.");
  if (!/^[\p{L} .'-]+$/u.test(text)) return fieldResult("invalid", "Letters only, please.");
  if (text.replace(/[^\p{L}]/gu, "").length < 2) return fieldResult("incomplete", "Keep going.");
  return fieldResult("valid", "Looks good.");
}

// ZIP code: numbers only, 3 to 10 digits
function checkPostalField(value) {
  const text = value.trim();
  if (text === "") return fieldResult("empty", "Please enter the ZIP code.");
  if (/\D/.test(text)) return fieldResult("invalid", "Numbers only, please.");
  if (text.length < 3) return fieldResult("incomplete", "Keep going: 3–10 digits.");
  if (text.length > 10) return fieldResult("invalid", "At most 10 digits.");
  return fieldResult("valid", "Looks good.");
}

// Which check each field uses
const fieldChecks = {
  userName: checkNameField,
  userEmailAddress: checkEmailField,
  userPhoneNumber: checkPhoneField,
  paymentMethod: checkPaymentMethodField,
  cardName: checkNameField,
  cardNumber: checkCardNumberField,
  cardExpiryDate: checkExpiryField,
  cvvNumber: checkCvvField,
  billingAddress: checkStreetField,
  billingAddCity: checkPlaceField,
  billingAddState: checkPlaceField,
  billingAddZip: checkPostalField,
  userMailingAddress: checkStreetField,
  userMailingAddCity: checkPlaceField,
  userMailingAddState: checkPlaceField,
  userMailingAddZip: checkPostalField
};

const mailingFieldIds = ["userMailingAddress", "userMailingAddCity", "userMailingAddState", "userMailingAddZip"];

// The mailing address is optional, but once any part of it is filled in, all of it is needed
function isFieldRequired(field) {
  if (!mailingFieldIds.includes(field.id)) return true;
  return mailingFieldIds.some((id) => document.getElementById(id).value.trim() !== "");
}

// The status line under a field (created the first time it's needed)
function fieldStatusLine(field) {
  const anchor = field.closest(".phone-row") || field;
  let line = anchor.nextElementSibling;

  if (!line || !line.classList.contains("field-message")) {
    line = document.createElement("p");
    line.className = "field-message";
    line.id = `${field.id}Status`;
    line.setAttribute("aria-live", "polite");
    anchor.after(line);
    field.setAttribute("aria-describedby", line.id);
  }
  return line;
}

function clearFieldStatus(field) {
  const line = fieldStatusLine(field);
  line.textContent = "";
  line.className = "field-message";
  field.classList.remove("is-valid", "is-invalid", "is-incomplete");
  field.removeAttribute("aria-invalid");
}

// "finished" is true when the customer leaves the field or presses Submit:
// then an unfinished or empty required field shows as an error instead of a hint
function showFieldStatus(field, finished) {
  const check = fieldChecks[field.id];
  if (!check || field.disabled) {
    clearFieldStatus(field);
    return true;
  }

  const { state, message } = check(field.value);
  let shown = state;

  if (state === "empty") {
    if (!finished || !isFieldRequired(field)) {
      clearFieldStatus(field);
      return !isFieldRequired(field);
    }
    shown = "invalid";
  } else if (state === "incomplete" && finished) {
    shown = "invalid";
  }

  // A hint like "Keep going: ..." reads as "Not finished: ..." once they've moved on
  const text = state === "incomplete" && finished ? message.replace(/^Keep going:/, "Not finished:") : message;

  const line = fieldStatusLine(field);
  line.textContent = shown === "valid" ? `✓ ${text}` : text;
  line.className = `field-message is-${shown}`;

  field.classList.remove("is-valid", "is-invalid", "is-incomplete");
  field.classList.add(`is-${shown}`);
  field.toggleAttribute("aria-invalid", shown === "invalid");

  return state === "valid";
}

// Checks every field in a form (used on Submit); returns true if they're all good
function checkFormFields(form) {
  const fields = [...form.querySelectorAll("input, select")].filter((field) => fieldChecks[field.id]);
  const results = fields.map((field) => showFieldStatus(field, true));
  const firstProblem = fields.find((field, i) => !results[i]);

  if (firstProblem) {
    firstProblem.focus();
  }
  return !firstProblem;
}

function initLiveFieldChecks() {
  if (!document.querySelector("#checkoutForms")) return; // only the checkout page

  Object.keys(fieldChecks).forEach((id) => {
    const field = document.getElementById(id);
    if (!field) return;

    field.addEventListener("input", () => {
      field.dataset.touched = "true";
      showFieldStatus(field, false);
    });
    field.addEventListener("change", () => {
      field.dataset.touched = "true";
      showFieldStatus(field, field.tagName === "SELECT");
    });
    field.addEventListener("blur", () => {
      if (field.dataset.touched) showFieldStatus(field, true);
    });
  });

  // Changing the country code can make the same number too long or fine
  const country = document.querySelector("#userPhoneCountry");
  const phone = document.querySelector("#userPhoneNumber");
  country.addEventListener("change", () => {
    if (phone.dataset.touched) showFieldStatus(phone, true);
  });
}


// ============================================================================
// INITIALIZATION RUNNER
// - Wires all functions upon DOM ready across all pages
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  initEventsGrid();
  initArtistsPage();
  initCheckoutEvent();
  initTicketPricesDisplay();
  initOrderSummary();
  initLiveFieldChecks();
  initOrderLookup();
});