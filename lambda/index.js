// Week 11 Lambda handler for Backyard Live ticket orders
//
// POST /api/orders                  -> validate with backend.js, save to DynamoDB,
//                                      return the confirmation number (transactionId)
// GET  /api/orders/{transactionId}  -> look up a saved order by its confirmation number
//
// In the Lambda console this file sits next to the backend folder:
//   index.js
//   backend/backend.js   (the same file as backend/backend.js in this repo, unchanged)

const { processTicketOrder } = require("./backend/backend");
const { randomUUID } = require("node:crypto");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand
} = require("@aws-sdk/lib-dynamodb");

// Table name comes from the Lambda environment variable TABLE_NAME
const TABLE_NAME = process.env.TABLE_NAME;
const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// The server's own copy of the events. Dates, lineups, and stock come from here,
// never from the browser, so a customer can't change them before ordering.
const EVENTS = {
  "evt-halloween": {
    name: "Halloween",
    dateTime: "2026-10-30T19:00",
    mainArtists: ["Zack Tabudlo", "Janine Teñoso"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-thanksgiving": {
    name: "Thanksgiving",
    dateTime: "2026-11-28T19:00",
    mainArtists: ["Dionela", "Adie"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-christmas": {
    name: "Christmas",
    dateTime: "2026-12-24T19:00",
    mainArtists: ["Adie", "Janine Teñoso"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-newyear": {
    name: "New Year",
    dateTime: "2026-12-30T19:00",
    mainArtists: ["Zack Tabudlo", "Dionela"],
    stock: { general: 100, premium: 50, vip: 20 }
  },
  "evt-valentines": {
    name: "Valentine's Day",
    dateTime: "2027-02-14T19:00",
    mainArtists: ["Zack Tabudlo", "Janine Teñoso", "Dionela", "Adie"],
    stock: { general: 100, premium: 50, vip: 20 }
  }
};

// One response shape for every success and error
function reply(statusCode, result) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(result)
  };
}

// The customer's contact details are checked again here; the browser's checks
// are helpful, but the server has the final say
function checkCustomer(body) {
  const name = String(body.customerName || "").trim();
  const email = String(body.customerEmail || "").trim();
  const phoneDigits = String(body.customerPhone || "").replace(/[\s\-()+]/g, "");

  if (name.length < 2) {
    return "Please enter your full name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return "Please enter a valid email.";
  }
  if (!/^\d{7,15}$/.test(phoneDigits)) {
    return "Please enter a valid phone number.";
  }
  return "";
}

exports.handler = async (event = {}) => {
  const method =
    event.requestContext?.http?.method ||
    event.httpMethod ||
    "POST";

  if (!TABLE_NAME) {
    return reply(500, {
      success: false,
      message: "Database configuration error."
    });
  }

  try {
    // ---- GET: look up an order by its confirmation number ----
    if (method === "GET") {
      const transactionId = event.pathParameters?.transactionId;

      if (!transactionId?.trim()) {
        return reply(400, {
          success: false,
          message: "A confirmation number is required."
        });
      }

      const response = await dynamo.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: { transactionId: transactionId.trim() }
        })
      );

      if (!response.Item) {
        return reply(404, {
          success: false,
          message: "No order was found with that confirmation number."
        });
      }

      return reply(200, {
        success: true,
        transaction: response.Item
      });
    }

    if (method !== "POST") {
      return reply(405, {
        success: false,
        message: "Only GET and POST are supported."
      });
    }

    // ---- POST: validate the order, then save it ----
    let body;
    try {
      body = JSON.parse(event.body || "");
    } catch (error) {
      return reply(400, {
        success: false,
        message: "Request body must contain valid JSON."
      });
    }

    const ticketEvent = EVENTS[body.eventId];
    if (!ticketEvent) {
      return reply(400, {
        success: false,
        message: "Please choose a valid event."
      });
    }

    const customerProblem = checkCustomer(body);
    if (customerProblem) {
      return reply(400, {
        success: false,
        message: customerProblem
      });
    }

    // backend.js owns the business rules: event on sale, 1-10 tickets within stock, price
    const result = processTicketOrder({
      event: ticketEvent,
      ticketType: body.ticketType,
      quantity: Number(body.quantity)
    });

    if (!result.ok) {
      return reply(400, {
        success: false,
        message: result.message
      });
    }

    // The official record: ID, time, status, and prices are set by the server, never the browser.
    // Card details are never sent here or stored.
    const record = {
      transactionId: `ORD-${randomUUID()}`,
      submittedAt: new Date().toISOString(),
      status: "Confirmed",
      eventId: body.eventId,
      eventName: ticketEvent.name,
      eventDate: ticketEvent.dateTime,
      ticketType: body.ticketType,
      quantity: Number(body.quantity),
      priceTier: result.priceTier,
      unitPrice: result.unitPrice,
      total: result.total,
      customerName: String(body.customerName).trim(),
      customerEmail: String(body.customerEmail).trim(),
      customerPhone: String(body.customerPhone).trim()
    };

    await dynamo.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: record,
      ConditionExpression: "attribute_not_exists(transactionId)"
    }));

    return reply(200, {
      success: true,
      persisted: true,
      transactionId: record.transactionId,
      status: record.status,
      total: record.total,
      message: `Order saved. Your confirmation number is ${record.transactionId}.`
    });
  } catch (error) {
    console.error(error);
    return reply(500, {
      success: false,
      message: "Something went wrong saving or reading the order. Please try again."
    });
  }
};
