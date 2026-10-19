// Business rules for Backyard Live ticket orders

// Max tickets one purchase can include (BR-4)
const maxTicketsAllowed = 10;

// Ticket prices in PHP when 1-2 main artists perform
const basePrices = {
  general: 200,
  premium: 500,
  vip: 1000
};

// Events with 3 or more main artists cost 20% more
const headlinerMinMainArtists = 3;
const headlinerMarkup = 0.2;

// Rule 1: Event must be on sale (BR-8)
// No tickets for events that already started or are sold out
function checkEventOnSale(event, now = new Date()) {
  if (!event) {
    return { ok: false, message: "Please choose an event." };
  }

  if (new Date(event.dateTime) <= now) {
    return { ok: false, message: "This event has already happened." };
  }

  const ticketsLeft = event.stock.general + event.stock.premium + event.stock.vip;

  if (ticketsLeft === 0) {
    return { ok: false, message: "Sorry, this event is sold out." };
  }

  return { ok: true, message: "Event is on sale." };
}

// Rule 2: Ticket quantity (BR-2, BR-4)
// 1-10 tickets per order, and not more than what is left for that ticket type
function checkTicketQuantity(event, ticketType, quantity) {
  if (!Object.hasOwn(basePrices, ticketType)) {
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

  const available = event.stock[ticketType];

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

// Rule 3: Price
// 3 or more main artists makes it a headliner event with a 20% markup
function calculateOrderTotal(event, ticketType, quantity) {
  const isHeadliner = event.mainArtists.length >= headlinerMinMainArtists;

  let unitPrice = basePrices[ticketType];

  if (isHeadliner) {
    unitPrice = Math.round(unitPrice * (1 + headlinerMarkup));
  }

  return {
    priceTier: isHeadliner ? "headliner" : "standard",
    unitPrice: unitPrice,
    total: unitPrice * quantity
  };
}

// Receives one ticket order and runs every rule in order.
// Stops at the first rule that fails, so an invalid order is never priced.
function processTicketOrder(order, now = new Date()) {
  const eventCheck = checkEventOnSale(order.event, now);

  if (!eventCheck.ok) {
    return eventCheck;
  }

  const quantityCheck = checkTicketQuantity(order.event, order.ticketType, order.quantity);

  if (!quantityCheck.ok) {
    return quantityCheck;
  }

  const price = calculateOrderTotal(order.event, order.ticketType, order.quantity);

  return {
    ok: true,
    message: `Order accepted: ${order.quantity} ${order.ticketType} ticket(s) for ₱${price.total.toLocaleString("en-US")}.`,
    priceTier: price.priceTier,
    unitPrice: price.unitPrice,
    total: price.total
  };
}

module.exports = {
  maxTicketsAllowed,
  basePrices,
  checkEventOnSale,
  checkTicketQuantity,
  calculateOrderTotal,
  processTicketOrder
};
