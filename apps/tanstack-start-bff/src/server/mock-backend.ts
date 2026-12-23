import type {
  ShipmentDetail,
  ShipmentEvent,
  ShipmentStatus,
  ShipmentSummary,
} from "../lib/api-types";
import { waitForMockLatency } from "./mock-latency";

export interface MockBackend {
  fetchShipments(
    orderIds: string[],
  ): Promise<Record<string, ShipmentSummary | null>>;
  fetchShipment(orderId: string): Promise<ShipmentDetail | null>;
}

interface ShipmentRecord {
  carrier: string;
  trackingNumber: string;
  status: ShipmentStatus;
  eta: string | null;
  events: ShipmentEvent[];
}

const shipments: Readonly<Record<string, ShipmentRecord>> = {
  "ord-1001": {
    carrier: "Parcel Post",
    trackingNumber: "PP-1001-GB",
    status: "delivered",
    eta: null,
    events: [
      {
        at: "2026-12-18T14:00:00.000Z",
        label: "Label created",
        location: "Bristol, GB",
      },
      {
        at: "2026-12-19T08:30:00.000Z",
        label: "Collected",
        location: "Bristol, GB",
      },
      {
        at: "2026-12-21T11:15:00.000Z",
        label: "Delivered",
        location: "London, GB",
      },
    ],
  },
  "ord-1002": {
    carrier: "Northstar Freight",
    trackingNumber: "NF-1002-US",
    status: "delayed",
    eta: "2026-12-27T18:00:00.000Z",
    events: [
      {
        at: "2026-12-20T09:00:00.000Z",
        label: "Label created",
        location: "Austin, US",
      },
      {
        at: "2026-12-21T10:00:00.000Z",
        label: "In transit",
        location: "Dallas, US",
      },
      {
        at: "2026-12-22T16:00:00.000Z",
        label: "Delayed at sorting hub",
        location: "Dallas, US",
      },
    ],
  },
  "ord-1005": {
    carrier: "Parcel Post",
    trackingNumber: "PP-1005-US",
    status: "in_transit",
    eta: "2026-12-26T18:00:00.000Z",
    events: [
      {
        at: "2026-12-21T11:30:00.000Z",
        label: "Label created",
        location: "Denver, US",
      },
      {
        at: "2026-12-22T07:45:00.000Z",
        label: "In transit",
        location: "Salt Lake City, US",
      },
    ],
  },
  "ord-1006": {
    carrier: "Northstar Freight",
    trackingNumber: "NF-1006-GB",
    status: "exception",
    eta: null,
    events: [
      {
        at: "2026-12-21T09:00:00.000Z",
        label: "Label created",
        location: "Manchester, GB",
      },
      {
        at: "2026-12-22T06:30:00.000Z",
        label: "In transit",
        location: "Birmingham, GB",
      },
      {
        at: "2026-12-22T19:10:00.000Z",
        label: "Address needs verification",
        location: "Birmingham, GB",
      },
    ],
  },
  "ord-1007": {
    carrier: "Parcel Post",
    trackingNumber: "PP-1007-US",
    status: "delivered",
    eta: null,
    events: [
      {
        at: "2026-12-17T15:30:00.000Z",
        label: "Label created",
        location: "Seattle, US",
      },
      {
        at: "2026-12-19T09:00:00.000Z",
        label: "Delivered",
        location: "Portland, US",
      },
    ],
  },
  "ord-1009": {
    carrier: "Parcel Post",
    trackingNumber: "PP-1009-US",
    status: "delivered",
    eta: null,
    events: [
      {
        at: "2026-12-15T09:45:00.000Z",
        label: "Label created",
        location: "Boston, US",
      },
      {
        at: "2026-12-16T14:20:00.000Z",
        label: "Delivered",
        location: "Cambridge, US",
      },
    ],
  },
  "ord-1010": {
    carrier: "Northstar Freight",
    trackingNumber: "NF-1010-FI",
    status: "in_transit",
    eta: "2026-12-28T12:00:00.000Z",
    events: [
      {
        at: "2026-12-20T14:00:00.000Z",
        label: "Label created",
        location: "Helsinki, FI",
      },
      {
        at: "2026-12-21T08:15:00.000Z",
        label: "In transit",
        location: "Tampere, FI",
      },
    ],
  },
};

function toSummary(record: ShipmentRecord): ShipmentSummary {
  return {
    carrier: record.carrier,
    trackingNumber: record.trackingNumber,
    status: record.status,
    eta: record.eta,
    lastEvent: record.events.at(-1)?.label ?? "No shipment events",
  };
}

function toDetail(record: ShipmentRecord): ShipmentDetail {
  return {
    ...toSummary(record),
    events: record.events.map((event) => ({ ...event })),
  };
}

export function createMockBackend(latencyMs = 45): MockBackend {
  return {
    async fetchShipments(orderIds) {
      await waitForMockLatency(latencyMs);
      const result: Record<string, ShipmentSummary | null> = {};

      for (const orderId of orderIds) {
        const record = shipments[orderId];
        result[orderId] = record ? toSummary(record) : null;
      }

      return result;
    },
    async fetchShipment(orderId) {
      await waitForMockLatency(latencyMs);
      const record = shipments[orderId];
      return record ? toDetail(record) : null;
    },
  };
}

export const mockBackend = createMockBackend();
