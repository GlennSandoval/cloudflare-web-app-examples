import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DashboardResponse } from "../lib/api-types";
import { DashboardView } from "./DashboardView";

const dashboard: DashboardResponse = {
  generatedAt: "2026-12-23T09:00:00.000Z",
  metrics: {
    totalOrders: 12,
    recognisedRevenueCents: 126400,
    fulfilmentRate: 7 / 11,
    atRiskShipments: 1,
  },
  statusBreakdown: [{ status: "shipped", orders: 4, totalCents: 35800 }],
  topCustomers: [
    {
      customerId: "cust-003",
      customerName: "Katherine Johnson",
      tier: "growth",
      orders: 1,
      revenueCents: 49900,
    },
  ],
  atRiskOrders: [
    {
      orderId: "ord-1002",
      customerName: "Grace Hopper",
      orderStatus: "shipped",
      shipmentStatus: "delayed",
      reason: "Delayed at sorting hub",
      eta: "2026-12-27T18:00:00.000Z",
    },
  ],
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("DashboardView", () => {
  it("loads the dashboard from the REST API and refreshes on demand", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(dashboard));
    vi.stubGlobal("fetch", fetchMock);

    render(<DashboardView />);

    expect(await screen.findByText("$1,264")).toBeTruthy();
    expect(screen.getByText(/Delayed at sorting hub/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("/api/dashboard", {
      headers: { accept: "application/json" },
    });

    fireEvent.click(await screen.findByRole("button", { name: "Refresh" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("shows the API error message when the request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            error: {
              code: "INTERNAL_ERROR",
              message: "Unable to load dashboard data.",
            },
          },
          { status: 500 },
        ),
      ),
    );

    render(<DashboardView />);

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Unable to load dashboard data.",
    );
  });
});
