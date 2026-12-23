// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  ApiErrorResponse,
  DashboardResponse,
  OrderDetail,
  OrdersResponse,
} from "../lib/api-types";
import { createApiHandlers } from "./api";
import { createMockBackend } from "./mock-backend";
import { createMockDatabase } from "./mock-db";

const handlers = createApiHandlers({
  db: createMockDatabase(0),
  backend: createMockBackend(0),
});

async function readJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BFF REST API", () => {
  it("aggregates dashboard metrics from mock database and backend calls", async () => {
    const response = await handlers.getDashboard();
    expect(response.status).toBe(200);

    const body = await readJson<DashboardResponse>(response);
    expect(body.metrics.totalOrders).toBe(12);
    expect(body.metrics.recognisedRevenueCents).toBe(126400);
    expect(body.metrics.fulfilmentRate).toBeCloseTo(7 / 11);
    expect(body.metrics.atRiskShipments).toBe(2);
    expect(body.atRiskOrders.map((order) => order.orderId).sort()).toEqual([
      "ord-1002",
      "ord-1006",
    ]);
    expect(body.topCustomers[0]).toMatchObject({
      customerName: "Katherine Johnson",
      revenueCents: 49900,
    });
  });

  it("lists orders with status filtering and a limit", async () => {
    const response = await handlers.listOrders(
      new Request("http://example.test/api/orders?status=shipped&limit=2"),
    );
    expect(response.status).toBe(200);

    const body = await readJson<OrdersResponse>(response);
    expect(body.total).toBe(4);
    expect(body.limit).toBe(2);
    expect(body.status).toBe("shipped");
    expect(body.orders).toHaveLength(2);
    expect(body.orders.every((order) => order.status === "shipped")).toBe(true);
  });

  it("rejects unknown statuses and invalid limits", async () => {
    const badStatus = await handlers.listOrders(
      new Request("http://example.test/api/orders?status=unknown"),
    );
    expect(badStatus.status).toBe(400);
    expect((await readJson<ApiErrorResponse>(badStatus)).error.code).toBe(
      "INVALID_STATUS",
    );

    const badLimit = await handlers.listOrders(
      new Request("http://example.test/api/orders?limit=51"),
    );
    expect(badLimit.status).toBe(400);
    expect((await readJson<ApiErrorResponse>(badLimit)).error.code).toBe(
      "INVALID_LIMIT",
    );
  });

  it("returns order detail with customer and shipment events", async () => {
    const response = await handlers.getOrderDetail("ord-1002");
    expect(response.status).toBe(200);

    const body = await readJson<OrderDetail>(response);
    expect(body.customer.name).toBe("Grace Hopper");
    expect(body.shipment?.status).toBe("delayed");
    expect(body.shipment?.events.map((event) => event.label)).toContain(
      "Delayed at sorting hub",
    );
  });

  it("returns a structured 404 for an unknown order", async () => {
    const response = await handlers.getOrderDetail("ord-9999");
    expect(response.status).toBe(404);
    expect((await readJson<ApiErrorResponse>(response)).error).toEqual({
      code: "ORDER_NOT_FOUND",
      message: 'Order "ord-9999" was not found.',
    });
  });

  it("returns a structured 500 response when the backend fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const failingHandlers = createApiHandlers({
      db: createMockDatabase(0),
      backend: {
        fetchShipments: async () => {
          throw new Error("backend unavailable");
        },
        fetchShipment: async () => {
          throw new Error("backend unavailable");
        },
      },
    });

    const response = await failingHandlers.getDashboard();
    expect(response.status).toBe(500);
    expect((await readJson<ApiErrorResponse>(response)).error.code).toBe(
      "INTERNAL_ERROR",
    );
  });

  it("serves an OpenAPI document covering every BFF endpoint", async () => {
    const response = await handlers.getOpenApi();
    expect(response.status).toBe(200);

    const spec = await readJson<{
      openapi: string;
      paths: Record<string, { get?: unknown }>;
    }>(response);
    expect(spec.openapi).toBe("3.1.0");
    expect(Object.keys(spec.paths)).toEqual([
      "/api/dashboard",
      "/api/orders",
      "/api/orders/{id}",
    ]);
    for (const path of Object.values(spec.paths)) {
      expect(path.get).toBeDefined();
    }
  });

  it("serves Swagger UI HTML pointing at the spec and static assets", async () => {
    const response = await handlers.getDocs();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");

    const html = await response.text();
    expect(html).toContain("/api/openapi.json");
    expect(html).toContain("/swagger-ui/swagger-ui.css");
    expect(html).toContain("/swagger-ui/swagger-ui-bundle.js");
  });
});
