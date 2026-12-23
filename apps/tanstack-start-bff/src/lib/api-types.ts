export const ORDER_STATUSES = [
  "pending",
  "paid",
  "shipped",
  "delivered",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const SHIPMENT_STATUSES = [
  "label_created",
  "in_transit",
  "delayed",
  "delivered",
  "exception",
] as const;

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export type CustomerTier = "enterprise" | "growth" | "starter";

export interface Customer {
  id: string;
  name: string;
  email: string;
  tier: CustomerTier;
  countryCode: string;
}

export interface ShipmentSummary {
  carrier: string;
  trackingNumber: string;
  status: ShipmentStatus;
  eta: string | null;
  lastEvent: string;
}

export interface ShipmentEvent {
  at: string;
  label: string;
  location: string;
}

export interface ShipmentDetail extends ShipmentSummary {
  events: ShipmentEvent[];
}

export interface OrderSummary {
  id: string;
  customerId: string;
  customerName: string;
  item: string;
  quantity: number;
  totalCents: number;
  currency: "USD";
  status: OrderStatus;
  createdAt: string;
  shipment: ShipmentSummary | null;
}

export interface OrderDetail extends Omit<OrderSummary, "shipment"> {
  customer: Customer;
  shipment: ShipmentDetail | null;
}

export interface DashboardMetrics {
  totalOrders: number;
  recognisedRevenueCents: number;
  fulfilmentRate: number;
  atRiskShipments: number;
}

export interface StatusBreakdown {
  status: OrderStatus;
  orders: number;
  totalCents: number;
}

export interface TopCustomer {
  customerId: string;
  customerName: string;
  tier: CustomerTier;
  orders: number;
  revenueCents: number;
}

export interface AtRiskOrder {
  orderId: string;
  customerName: string;
  orderStatus: OrderStatus;
  shipmentStatus: ShipmentStatus;
  reason: string;
  eta: string | null;
}

export interface DashboardResponse {
  generatedAt: string;
  metrics: DashboardMetrics;
  statusBreakdown: StatusBreakdown[];
  topCustomers: TopCustomer[];
  atRiskOrders: AtRiskOrder[];
}

export interface OrdersResponse {
  orders: OrderSummary[];
  total: number;
  limit: number;
  status: OrderStatus | null;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
