import type { Customer, OrderStatus } from "../lib/api-types";
import { waitForMockLatency } from "./mock-latency";

export interface OrderRecord {
  id: string;
  customerId: string;
  item: string;
  quantity: number;
  totalCents: number;
  currency: "USD";
  status: OrderStatus;
  createdAt: string;
}

export interface MockDatabase {
  listOrders(): Promise<OrderRecord[]>;
  findOrder(id: string): Promise<OrderRecord | null>;
  listCustomers(): Promise<Customer[]>;
  findCustomer(id: string): Promise<Customer | null>;
}

const customers: readonly Customer[] = [
  {
    id: "cust-001",
    name: "Ada Lovelace",
    email: "ada@example.com",
    tier: "enterprise",
    countryCode: "GB",
  },
  {
    id: "cust-002",
    name: "Grace Hopper",
    email: "grace@example.com",
    tier: "enterprise",
    countryCode: "US",
  },
  {
    id: "cust-003",
    name: "Katherine Johnson",
    email: "katherine@example.com",
    tier: "growth",
    countryCode: "US",
  },
  {
    id: "cust-004",
    name: "Linus Torvalds",
    email: "linus@example.com",
    tier: "starter",
    countryCode: "FI",
  },
  {
    id: "cust-005",
    name: "Margaret Hamilton",
    email: "margaret@example.com",
    tier: "growth",
    countryCode: "US",
  },
];

const orders: readonly OrderRecord[] = [
  {
    id: "ord-1001",
    customerId: "cust-001",
    item: "Edge Runtime Kit",
    quantity: 2,
    totalCents: 24900,
    currency: "USD",
    status: "delivered",
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "ord-1002",
    customerId: "cust-002",
    item: "Workers Socks",
    quantity: 5,
    totalCents: 12500,
    currency: "USD",
    status: "shipped",
    createdAt: "2026-12-20T09:30:00.000Z",
  },
  {
    id: "ord-1003",
    customerId: "cust-003",
    item: "D1 Dashboard License",
    quantity: 1,
    totalCents: 49900,
    currency: "USD",
    status: "paid",
    createdAt: "2026-12-22T14:15:00.000Z",
  },
  {
    id: "ord-1004",
    customerId: "cust-004",
    item: "Sticker Pack",
    quantity: 3,
    totalCents: 1500,
    currency: "USD",
    status: "pending",
    createdAt: "2026-12-22T16:40:00.000Z",
  },
  {
    id: "ord-1005",
    customerId: "cust-005",
    item: "KV Keyring",
    quantity: 1,
    totalCents: 1200,
    currency: "USD",
    status: "shipped",
    createdAt: "2026-12-21T11:05:00.000Z",
  },
  {
    id: "ord-1006",
    customerId: "cust-001",
    item: "R2 Storage Crate",
    quantity: 1,
    totalCents: 18900,
    currency: "USD",
    status: "shipped",
    createdAt: "2026-12-21T08:20:00.000Z",
  },
  {
    id: "ord-1007",
    customerId: "cust-002",
    item: "Queues Hoodie",
    quantity: 2,
    totalCents: 9800,
    currency: "USD",
    status: "delivered",
    createdAt: "2026-12-17T15:00:00.000Z",
  },
  {
    id: "ord-1008",
    customerId: "cust-003",
    item: "Vectorize Sticker Pack",
    quantity: 4,
    totalCents: 2000,
    currency: "USD",
    status: "refunded",
    createdAt: "2026-12-16T12:45:00.000Z",
  },
  {
    id: "ord-1009",
    customerId: "cust-005",
    item: "Durable Objects Mug",
    quantity: 1,
    totalCents: 2400,
    currency: "USD",
    status: "delivered",
    createdAt: "2026-12-15T09:10:00.000Z",
  },
  {
    id: "ord-1010",
    customerId: "cust-004",
    item: "Workers T-Shirt",
    quantity: 1,
    totalCents: 3200,
    currency: "USD",
    status: "shipped",
    createdAt: "2026-12-20T13:25:00.000Z",
  },
  {
    id: "ord-1011",
    customerId: "cust-001",
    item: "Hyperdrive Poster",
    quantity: 2,
    totalCents: 3600,
    currency: "USD",
    status: "paid",
    createdAt: "2026-12-22T18:05:00.000Z",
  },
  {
    id: "ord-1012",
    customerId: "cust-002",
    item: "AI Gateway Cap",
    quantity: 1,
    totalCents: 2800,
    currency: "USD",
    status: "pending",
    createdAt: "2026-12-23T08:50:00.000Z",
  },
];

export function createMockDatabase(latencyMs = 35): MockDatabase {
  return {
    async listOrders() {
      await waitForMockLatency(latencyMs);
      return orders.map((order) => ({ ...order }));
    },
    async findOrder(id) {
      await waitForMockLatency(latencyMs);
      const order = orders.find((candidate) => candidate.id === id);
      return order ? { ...order } : null;
    },
    async listCustomers() {
      await waitForMockLatency(latencyMs);
      return customers.map((customer) => ({ ...customer }));
    },
    async findCustomer(id) {
      await waitForMockLatency(latencyMs);
      const customer = customers.find((candidate) => candidate.id === id);
      return customer ? { ...customer } : null;
    },
  };
}

export const mockDatabase = createMockDatabase();
