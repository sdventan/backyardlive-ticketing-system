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

function checkAvailability(event, quantity, ticketType) {
  if (!ticketType || !Object.hasOwn(BASE_PRICES, ticketType)) {
    return { ok: false, message: "Please choose a ticket type." };
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, message: "Enter a whole number of 1 or more." };
  }
  if (quantity > maxTicketsAllowed) {
    return {
      ok: false,
      message: `You can buy at most ${maxTicketsAllowed} tickets per purchase.`
    };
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

  // Event accent color for the summary title
  document.querySelector("#eventSummary").classList.add(`event-${selectedEvent.id.replace(/^evt-/, "")}`);

  checkoutForms.hidden = false;
}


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
      if (val === "general") opt.textContent = `General Admission — ₱${prices.general.toLocaleString()}`;
      if (val === "premium") opt.textContent = `Premium — ₱${prices.premium.toLocaleString()}`;
      if (val === "vip") opt.textContent = `VIP — ₱${prices.vip.toLocaleString()}`;
    });
  }
}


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

  const result = checkAvailability(storedEvent, quantity, ticketType);
  ticketMessage.textContent = result.message;

  if (result.ok) {
    const pricing = calculateTotal(storedEvent, ticketType, quantity);
    ticketMessage.textContent += ` Total: ₱${pricing.total.toLocaleString("en-US")}`;
    localStorage.setItem("backyard_order_data", JSON.stringify({ ticketType, quantity }));
    initOrderSummary(); // Keep summary in sync immediately
  }
}

// Running total that updates as the quantity or ticket type changes
function updateTicketTotal() {
  const ticketTotal = document.querySelector("#ticketTotal");
  const storedEvent = JSON.parse(localStorage.getItem("backyard_selected_event") || "null");
  if (!ticketTotal || !storedEvent) return;

  const quantity = Number(quantityInput.value);
  const ticketType = typeSelect.value;

  if (!ticketType || !Number.isInteger(quantity) || quantity < 1) {
    ticketTotal.textContent = "";
    return;
  }

  const pricing = calculateTotal(storedEvent, ticketType, quantity);
  ticketTotal.textContent = `Total: ₱${pricing.total.toLocaleString("en-US")}`;
}

if (ticketForm) {
  ticketForm.addEventListener("submit", handleTicketSubmit);
  quantityInput.addEventListener("input", updateTicketTotal);
  typeSelect.addEventListener("change", updateTicketTotal);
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

if (mailingSameAsBilling) {
  mailingSameAsBilling.addEventListener("change", function () {
    if (mailingSameAsBilling.checked) {
      mailingAddress.value = billingAddress.value;
      mailingCity.value = billingCity.value;
      mailingState.value = billingState.value;
      mailingZip.value = billingZip.value;
    } else {
      mailingAddress.value = "";
      mailingCity.value = "";
      mailingState.value = "";
      mailingZip.value = "";
    }
  });
}


// ============================================================================
// User Info Validation (International Phone: 7-15 digits)
// ============================================================================

const userInfoForm = document.querySelector("#userInfoForm");
const userInfoMessage = document.querySelector("#userInfoMessage");

function checkUserInfo(name, email, phone) {
  if (name.trim().length < 2) {
    return { ok: false, message: "Please enter your full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { ok: false, message: "Please enter a valid email, like name@example.com." };
  }
  const phoneDigits = phone.replace(/[\s\-()]/g, "");
  if (!/^\+?\d{7,15}$/.test(phoneDigits)) {
    return { ok: false, message: "Please enter a phone number with 7 to 15 digits." };
  }
  return { ok: true, message: "User info accepted!" };
}

function handleUserInfoSubmit(event) {
  event.preventDefault();
  const result = checkUserInfo(
    document.querySelector("#userName").value,
    document.querySelector("#userEmailAddress").value,
    document.querySelector("#userPhoneNumber").value
  );
  userInfoMessage.textContent = result.message;
}

if (userInfoForm) {
  userInfoForm.addEventListener("submit", handleUserInfoSubmit);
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
  if (!/^\d{4}-\d{2}$/.test(payment.cardExpiryDate)) {
    return { ok: false, message: "Please enter the expiry date as YYYY-MM." };
  }

  const [expiryYear, expiryMonth] = payment.cardExpiryDate.split("-").map(Number);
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

function handlePaymentSubmit(event) {
  event.preventDefault();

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
    paymentMessage.textContent = result.message;
    return;
  }

  // Check stock again when the user pays
  const storedEvent = JSON.parse(localStorage.getItem("backyard_selected_event") || "null");
  const orderData = JSON.parse(localStorage.getItem("backyard_order_data") || "null");

  if (!storedEvent || !orderData) {
    paymentMessage.textContent = "Payment accepted!";
    return;
  }

  const allEvents = getEvents();
  const liveEvent = allEvents.find((e) => e.id === storedEvent.id);

  if (!liveEvent || liveEvent.stock[orderData.ticketType] < orderData.quantity) {
    paymentMessage.textContent = "Payment failed: This ticket type just sold out. Please select another event.";
    return;
  }

  // Deduct tickets from stock
  liveEvent.stock[orderData.ticketType] -= orderData.quantity;
  saveEvents(allEvents);

  // Save confirmation record with Order ID
  const orderId = "ORD-" + Math.floor(100000 + Math.random() * 900000);
  const confirmedOrder = {
    orderId: orderId,
    eventName: liveEvent.name,
    ticketType: orderData.ticketType,
    quantity: orderData.quantity,
    total: calculateTotal(liveEvent, orderData.ticketType, orderData.quantity).total
  };
  localStorage.setItem("backyard_confirmed_order", JSON.stringify(confirmedOrder));

  paymentMessage.textContent = `Payment successful! Order ID: ${orderId}. Your tickets have been reserved.`;
}

if (paymentForm) {
  paymentForm.addEventListener("submit", handlePaymentSubmit);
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
});