import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  OrderDetail,
  OrderSummary,
  OrdersResponse,
  ShipmentSummary,
} from "../lib/api-types";
import { OrdersView } from "./OrdersView";

const shipment: ShipmentSummary = {
  carrier: "Northstar Freight",
  trackingNumber: "NF-1002-US",
  status: "delayed",
  eta: "2026-12-27T18:00:00.000Z",
  lastEvent: "Delayed at sorting hub",
};

const orderSummary: OrderSummary = {
  id: "ord-1002",
  customerId: "cust-002",
  customerName: "Grace Hopper",
  item: "Workers Socks",
  quantity: 5,
  totalCents: 12500,
  currency: "USD",
  status: "shipped",
  createdAt: "2026-12-20T09:30:00.000Z",
  shipment,
};

const ordersResponse: OrdersResponse = {
  orders: [orderSummary],
  total: 1,
  limit: 20,
  status: null,
};

const orderDetail: OrderDetail = {
  ...orderSummary,
  customer: {
    id: "cust-002",
    name: "Grace Hopper",
    email: "grace@example.com",
    tier: "enterprise",
    countryCode: "US",
  },
  shipment: {
    ...shipment,
    events: [
      {
        at: "2026-12-20T09:00:00.000Z",
        label: "Label created",
        location: "Austin, US",
      },
      {
        at: "2026-12-22T16:00:00.000Z",
        label: "Delayed at sorting hub",
        location: "Dallas, US",
      },
    ],
  },
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("OrdersView", () => {
  it("filters orders through the REST API and loads order details", async () => {
    const fetchMock = vi.fn(async (input: string) => {
      if (input === "/api/orders") {
        return Response.json(ordersResponse);
      }
      if (input === "/api/orders?status=shipped") {
        return Response.json({ ...ordersResponse, status: "shipped" });
      }
      if (input === "/api/orders/ord-1002") {
        return Response.json(orderDetail);
      }
      return Response.json(
        { error: { code: "NOT_FOUND", message: "Not found." } },
        { status: 404 },
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<OrdersView />);

    expect(await screen.findByText("Workers Socks")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "shipped" },
    });

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/api/orders?status=shipped", {
        headers: { accept: "application/json" },
      }),
    );

    fireEvent.click(await screen.findByRole("button", { name: "Details" }));

    expect(await screen.findByText("Shipment history")).toBeTruthy();
    expect(await screen.findByText("Delayed at sorting hub")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/orders/ord-1002",
      expect.objectContaining({ headers: { accept: "application/json" } }),
    );
  });
});
