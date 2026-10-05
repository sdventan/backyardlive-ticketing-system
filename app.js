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
ticketForm.addEventListener("submit", handleTicketSubmit);
updateInventoryDisplay(); // show starting values on page load