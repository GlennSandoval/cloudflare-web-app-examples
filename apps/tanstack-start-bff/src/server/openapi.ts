import { ORDER_STATUSES, SHIPMENT_STATUSES } from "../lib/api-types";

const errorResponse = {
  description: "Structured API error",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ApiErrorResponse" },
    },
  },
};

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Order Operations BFF API",
    version: "1.0.0",
    description:
      "REST API for the order operations backend for frontend. Aggregates mock database and mock backend API calls in a Cloudflare Worker.",
  },
  servers: [{ url: "/" }],
  tags: [
    {
      name: "BFF",
      description: "Aggregated order operations data for the React client.",
    },
  ],
  paths: {
    "/api/dashboard": {
      get: {
        tags: ["BFF"],
        summary: "Get dashboard metrics",
        description:
          "Joins orders and customers from the mock database with shipment data from the mock backend API, then computes revenue, fulfilment and risk metrics.",
        responses: {
          "200": {
            description: "Aggregated dashboard data",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/DashboardResponse" },
              },
            },
          },
          "500": errorResponse,
        },
      },
    },
    "/api/orders": {
      get: {
        tags: ["BFF"],
        summary: "List orders",
        description:
          "Returns orders with customer names and shipment summaries. Results are sorted newest first.",
        parameters: [
          {
            name: "status",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/OrderStatus" },
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: {
              type: "integer",
              minimum: 1,
              maximum: 50,
              default: 20,
            },
          },
        ],
        responses: {
          "200": {
            description: "Matching orders",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrdersResponse" },
              },
            },
          },
          "400": errorResponse,
          "500": errorResponse,
        },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["BFF"],
        summary: "Get an order",
        description:
          "Returns one order with its customer record and shipment event history.",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "ord-1002",
          },
        ],
        responses: {
          "200": {
            description: "Order detail",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderDetail" },
              },
            },
          },
          "404": errorResponse,
          "500": errorResponse,
        },
      },
    },
  },
  components: {
    schemas: {
      OrderStatus: {
        type: "string",
        enum: [...ORDER_STATUSES],
      },
      ShipmentStatus: {
        type: "string",
        enum: [...SHIPMENT_STATUSES],
      },
      CustomerTier: {
        type: "string",
        enum: ["enterprise", "growth", "starter"],
      },
      Customer: {
        type: "object",
        required: ["id", "name", "email", "tier", "countryCode"],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
          tier: { $ref: "#/components/schemas/CustomerTier" },
          countryCode: { type: "string" },
        },
      },
      ShipmentSummary: {
        type: "object",
        required: ["carrier", "trackingNumber", "status", "eta", "lastEvent"],
        properties: {
          carrier: { type: "string" },
          trackingNumber: { type: "string" },
          status: { $ref: "#/components/schemas/ShipmentStatus" },
          eta: {
            anyOf: [{ type: "string", format: "date-time" }, { type: "null" }],
          },
          lastEvent: { type: "string" },
        },
      },
      ShipmentEvent: {
        type: "object",
        required: ["at", "label", "location"],
        properties: {
          at: { type: "string", format: "date-time" },
          label: { type: "string" },
          location: { type: "string" },
        },
      },
      ShipmentDetail: {
        allOf: [
          { $ref: "#/components/schemas/ShipmentSummary" },
          {
            type: "object",
            required: ["events"],
            properties: {
              events: {
                type: "array",
                items: { $ref: "#/components/schemas/ShipmentEvent" },
              },
            },
          },
        ],
      },
      OrderSummary: {
        type: "object",
        required: [
          "id",
          "customerId",
          "customerName",
          "item",
          "quantity",
          "totalCents",
          "currency",
          "status",
          "createdAt",
          "shipment",
        ],
        properties: {
          id: { type: "string" },
          customerId: { type: "string" },
          customerName: { type: "string" },
          item: { type: "string" },
          quantity: { type: "integer", minimum: 1 },
          totalCents: { type: "integer", minimum: 0 },
          currency: { type: "string", enum: ["USD"] },
          status: { $ref: "#/components/schemas/OrderStatus" },
          createdAt: { type: "string", format: "date-time" },
          shipment: {
            anyOf: [
              { $ref: "#/components/schemas/ShipmentSummary" },
              { type: "null" },
            ],
          },
        },
      },
      OrderDetail: {
        type: "object",
        required: [
          "id",
          "customerId",
          "customerName",
          "item",
          "quantity",
          "totalCents",
          "currency",
          "status",
          "createdAt",
          "customer",
          "shipment",
        ],
        properties: {
          id: { type: "string" },
          customerId: { type: "string" },
          customerName: { type: "string" },
          item: { type: "string" },
          quantity: { type: "integer", minimum: 1 },
          totalCents: { type: "integer", minimum: 0 },
          currency: { type: "string", enum: ["USD"] },
          status: { $ref: "#/components/schemas/OrderStatus" },
          createdAt: { type: "string", format: "date-time" },
          customer: { $ref: "#/components/schemas/Customer" },
          shipment: {
            anyOf: [
              { $ref: "#/components/schemas/ShipmentDetail" },
              { type: "null" },
            ],
          },
        },
      },
      DashboardMetrics: {
        type: "object",
        required: [
          "totalOrders",
          "recognisedRevenueCents",
          "fulfilmentRate",
          "atRiskShipments",
        ],
        properties: {
          totalOrders: { type: "integer", minimum: 0 },
          recognisedRevenueCents: { type: "integer", minimum: 0 },
          fulfilmentRate: { type: "number", minimum: 0, maximum: 1 },
          atRiskShipments: { type: "integer", minimum: 0 },
        },
      },
      StatusBreakdown: {
        type: "object",
        required: ["status", "orders", "totalCents"],
        properties: {
          status: { $ref: "#/components/schemas/OrderStatus" },
          orders: { type: "integer", minimum: 0 },
          totalCents: { type: "integer", minimum: 0 },
        },
      },
      TopCustomer: {
        type: "object",
        required: [
          "customerId",
          "customerName",
          "tier",
          "orders",
          "revenueCents",
        ],
        properties: {
          customerId: { type: "string" },
          customerName: { type: "string" },
          tier: { $ref: "#/components/schemas/CustomerTier" },
          orders: { type: "integer", minimum: 0 },
          revenueCents: { type: "integer", minimum: 0 },
        },
      },
      AtRiskOrder: {
        type: "object",
        required: [
          "orderId",
          "customerName",
          "orderStatus",
          "shipmentStatus",
          "reason",
          "eta",
        ],
        properties: {
          orderId: { type: "string" },
          customerName: { type: "string" },
          orderStatus: { $ref: "#/components/schemas/OrderStatus" },
          shipmentStatus: { $ref: "#/components/schemas/ShipmentStatus" },
          reason: { type: "string" },
          eta: {
            anyOf: [{ type: "string", format: "date-time" }, { type: "null" }],
          },
        },
      },
      DashboardResponse: {
        type: "object",
        required: [
          "generatedAt",
          "metrics",
          "statusBreakdown",
          "topCustomers",
          "atRiskOrders",
        ],
        properties: {
          generatedAt: { type: "string", format: "date-time" },
          metrics: { $ref: "#/components/schemas/DashboardMetrics" },
          statusBreakdown: {
            type: "array",
            items: { $ref: "#/components/schemas/StatusBreakdown" },
          },
          topCustomers: {
            type: "array",
            items: { $ref: "#/components/schemas/TopCustomer" },
          },
          atRiskOrders: {
            type: "array",
            items: { $ref: "#/components/schemas/AtRiskOrder" },
          },
        },
      },
      OrdersResponse: {
        type: "object",
        required: ["orders", "total", "limit", "status"],
        properties: {
          orders: {
            type: "array",
            items: { $ref: "#/components/schemas/OrderSummary" },
          },
          total: { type: "integer", minimum: 0 },
          limit: { type: "integer", minimum: 1 },
          status: {
            anyOf: [
              { $ref: "#/components/schemas/OrderStatus" },
              { type: "null" },
            ],
          },
        },
      },
      ApiErrorResponse: {
        type: "object",
        required: ["error"],
        properties: {
          error: {
            type: "object",
            required: ["code", "message"],
            properties: {
              code: { type: "string" },
              message: { type: "string" },
            },
          },
        },
      },
    },
  },
};
