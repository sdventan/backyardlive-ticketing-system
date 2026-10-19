// Inventory (placeholder starting values)
let ticketInventoryGeneral = 100;
let ticketInventoryVIP = 20;
let ticketInventoryPremium = 50;

// Max tickets one purchase can include
let maxTicketsAllowed = 10;

// Ticket form elements
const ticketForm = document.querySelector("#ticketForm");
const quantityInput = document.querySelector("#numOfTicketsBuy");
const typeSelect = document.querySelector("#selectedTicketType");
const ticketMessage = document.querySelector("#ticketMessage");

function getInventory(ticketType) {
  switch (ticketType) {
    case "general":
      return ticketInventoryGeneral;
    case "vip":
      return ticketInventoryVIP;
    case "premium":
      return ticketInventoryPremium;
    default:
      return null;
  }
}

function checkAvailability(quantity, ticketType) {
  if (!ticketType) {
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

  const available = getInventory(ticketType);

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

function handleTicketSubmit(event) {
  event.preventDefault();

  const quantity = Number(quantityInput.value);
  const ticketType = typeSelect.value;

  const result = checkAvailability(quantity, ticketType);
  ticketMessage.textContent = result.message;
}


// ---- Wire everything up ----
// Older pages don't have every form, so only wire up what exists
if (ticketForm) {
  ticketForm.addEventListener("submit", handleTicketSubmit);
}
//updateInventoryDisplay(); // show starting values on page load

// Billing address same as mailing address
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

// User info form
const userInfoForm = document.querySelector("#userInfoForm");
const userInfoMessage = document.querySelector("#userInfoMessage");

function checkUserInfo(name, email, phone) {
  if (name.trim().length < 2) {
    return { ok: false, message: "Please enter your full name." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { ok: false, message: "Please enter a valid email, like name@example.com." };
  }

  // Works for any country: optional +, then 7-15 digits.
  // Spaces, dashes, and parentheses are allowed and not counted.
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

// Payment form
const paymentForm = document.querySelector("#paymentForm");
const paymentMessage = document.querySelector("#paymentMessage");

// Works for any country: 3-10 letters, numbers, spaces, or hyphens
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

  // A card works until the end of its expiry month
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

  const result = checkPayment({
    cardName: document.querySelector("#cardName").value,
    cardNumber: document.querySelector("#cardNumber").value,
    cardExpiryDate: document.querySelector("#cardExpiryDate").value,
    cvvNumber: document.querySelector("#cvvNumber").value,
    mailingZip: mailingZip.value,
    billingZip: billingZip.value
  });

  paymentMessage.textContent = result.message;
}

if (paymentForm) {
  paymentForm.addEventListener("submit", handlePaymentSubmit);
}
