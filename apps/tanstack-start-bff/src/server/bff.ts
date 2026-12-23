import type {
  AtRiskOrder,
  Customer,
  DashboardResponse,
  OrderDetail,
  OrderStatus,
  OrderSummary,
  OrdersResponse,
  StatusBreakdown,
  TopCustomer,
} from "../lib/api-types";
import { ORDER_STATUSES } from "../lib/api-types";
import { type MockBackend, mockBackend } from "./mock-backend";
import { type MockDatabase, mockDatabase, type OrderRecord } from "./mock-db";

const RECOGNISED_STATUS: Record<OrderStatus, boolean> = {
  pending: false,
  paid: true,
  shipped: true,
  delivered: true,
  refunded: false,
};

const FULFILLED_STATUS: Record<OrderStatus, boolean> = {
  pending: false,
  paid: false,
  shipped: true,
  delivered: true,
  refunded: false,
};

export interface BffDependencies {
  db: MockDatabase;
  backend: MockBackend;
}

export const defaultBffDependencies: BffDependencies = {
  db: mockDatabase,
  backend: mockBackend,
};

function toOrderSummary(
  order: OrderRecord,
  customer: Customer | undefined,
  shipment: OrderSummary["shipment"],
): OrderSummary {
  return {
    id: order.id,
    customerId: order.customerId,
    customerName: customer?.name ?? "Unknown customer",
    item: order.item,
    quantity: order.quantity,
    totalCents: order.totalCents,
    currency: order.currency,
    status: order.status,
    createdAt: order.createdAt,
    shipment,
  };
}

export async function getDashboard(
  deps: BffDependencies = defaultBffDependencies,
): Promise<DashboardResponse> {
  const [orders, customers] = await Promise.all([
    deps.db.listOrders(),
    deps.db.listCustomers(),
  ]);

  const shipmentMap = orders.length
    ? await deps.backend.fetchShipments(orders.map((order) => order.id))
    : {};

  const customersById = new Map(
    customers.map((customer) => [customer.id, customer]),
  );

  const ordersWithShipments = orders.map((order) =>
    toOrderSummary(
      order,
      customersById.get(order.customerId),
      shipmentMap[order.id] ?? null,
    ),
  );

  const recognisedRevenueCents = orders.reduce(
    (total, order) =>
      total + (RECOGNISED_STATUS[order.status] ? order.totalCents : 0),
    0,
  );

  const nonRefundedOrders = orders.filter(
    (order) => order.status !== "refunded",
  );
  const fulfilledOrders = orders.filter(
    (order) => FULFILLED_STATUS[order.status],
  );
  const fulfilmentRate =
    nonRefundedOrders.length === 0
      ? 0
      : fulfilledOrders.length / nonRefundedOrders.length;

  const statusBreakdown: StatusBreakdown[] = ORDER_STATUSES.map((status) => {
    const matching = orders.filter((order) => order.status === status);
    return {
      status,
      orders: matching.length,
      totalCents: matching.reduce(
        (total, order) => total + order.totalCents,
        0,
      ),
    };
  });

  const customerStats = new Map<
    string,
    { orders: number; revenueCents: number }
  >();
  for (const order of orders) {
    if (!RECOGNISED_STATUS[order.status]) {
      continue;
    }

    const current = customerStats.get(order.customerId) ?? {
      orders: 0,
      revenueCents: 0,
    };
    current.orders += 1;
    current.revenueCents += order.totalCents;
    customerStats.set(order.customerId, current);
  }

  const topCustomers: TopCustomer[] = [...customerStats.entries()]
    .map(([customerId, stats]) => {
      const customer = customersById.get(customerId);
      return {
        customerId,
        customerName: customer?.name ?? "Unknown customer",
        tier: customer?.tier ?? "starter",
        orders: stats.orders,
        revenueCents: stats.revenueCents,
      };
    })
    .sort((left, right) => right.revenueCents - left.revenueCents)
    .slice(0, 3);

  const atRiskOrders: AtRiskOrder[] = [];
  for (const order of ordersWithShipments) {
    const shipment = order.shipment;
    if (
      shipment &&
      (shipment.status === "delayed" || shipment.status === "exception")
    ) {
      atRiskOrders.push({
        orderId: order.id,
        customerName: order.customerName,
        orderStatus: order.status,
        shipmentStatus: shipment.status,
        reason: shipment.lastEvent,
        eta: shipment.eta,
      });
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    metrics: {
      totalOrders: orders.length,
      recognisedRevenueCents,
      fulfilmentRate,
      atRiskShipments: atRiskOrders.length,
    },
    statusBreakdown,
    topCustomers,
    atRiskOrders,
  };
}

export interface ListOrdersOptions {
  status: OrderStatus | null;
  limit: number;
}

export async function listOrders(
  options: ListOrdersOptions,
  deps: BffDependencies = defaultBffDependencies,
): Promise<OrdersResponse> {
  const allOrders = await deps.db.listOrders();
  const filtered = allOrders
    .filter(
      (order) => options.status === null || order.status === options.status,
    )
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() -
        new Date(left.createdAt).getTime(),
    );

  const page = filtered.slice(0, options.limit);
  const [customers, shipmentMap] = await Promise.all([
    deps.db.listCustomers(),
    page.length
      ? deps.backend.fetchShipments(page.map((order) => order.id))
      : Promise.resolve<Record<string, OrderSummary["shipment"]>>({}),
  ]);

  const customersById = new Map(
    customers.map((customer) => [customer.id, customer]),
  );

  return {
    orders: page.map((order) =>
      toOrderSummary(
        order,
        customersById.get(order.customerId),
        shipmentMap[order.id] ?? null,
      ),
    ),
    total: filtered.length,
    limit: options.limit,
    status: options.status,
  };
}

export async function getOrderDetail(
  id: string,
  deps: BffDependencies = defaultBffDependencies,
): Promise<OrderDetail | null> {
  const order = await deps.db.findOrder(id);
  if (!order) {
    return null;
  }

  const [customer, shipment] = await Promise.all([
    deps.db.findCustomer(order.customerId),
    deps.backend.fetchShipment(order.id),
  ]);

  if (!customer) {
    throw new Error(
      `Order ${order.id} references missing customer ${order.customerId}.`,
    );
  }

  return {
    id: order.id,
    customerId: order.customerId,
    customerName: customer.name,
    item: order.item,
    quantity: order.quantity,
    totalCents: order.totalCents,
    currency: order.currency,
    status: order.status,
    createdAt: order.createdAt,
    customer,
    shipment,
  };
}
