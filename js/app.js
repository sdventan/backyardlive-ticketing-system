// Inventory (placeholder starting values)
let ticketInventoryGeneral = 100;
let ticketInventoryVIP = 20;
let ticketInventoryPremium = 5;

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
