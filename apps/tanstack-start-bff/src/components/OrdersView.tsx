import { useEffect, useState } from "react";
import { ApiError, getOrder, getOrders } from "../lib/api-client";
import type {
  OrderDetail,
  OrderStatus,
  OrdersResponse,
} from "../lib/api-types";
import { ORDER_STATUSES } from "../lib/api-types";
import { formatCurrency, formatDateTime, formatStatus } from "../lib/format";

type StatusFilter = "all" | OrderStatus;

export function OrdersView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [orders, setOrders] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setSelectedOrderId(null);
    setDetail(null);
    setDetailError(null);

    getOrders(statusFilter === "all" ? null : statusFilter)
      .then((result) => {
        if (active) {
          setOrders(result);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Unable to load orders.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  useEffect(() => {
    if (!selectedOrderId) {
      return;
    }

    let active = true;
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);

    getOrder(selectedOrderId)
      .then((result) => {
        if (active) {
          setDetail(result);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setDetailError(
            caught instanceof ApiError
              ? caught.message
              : "Unable to load order details.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setDetailLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedOrderId]);

  return (
    <div className="stack">
      <section className="hero">
        <p className="eyebrow">REST API client</p>
        <h1>Orders</h1>
        <p className="lede">
          Filter orders from <code>GET /api/orders</code> and load shipment
          history from <code>GET /api/orders/&#123;id&#125;</code>.
        </p>
      </section>

      <section className="card" aria-labelledby="orders-heading">
        <div className="card-heading">
          <h2 id="orders-heading">Order list</h2>
          <div className="filter-row">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
            >
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}

        {!orders && loading && (
          <p className="muted" role="status">
            Loading orders...
          </p>
        )}

        {orders && orders.orders.length === 0 && !loading && (
          <p className="muted">No orders match this filter.</p>
        )}

        {orders && orders.orders.length > 0 && (
          <>
            <p className="muted small">
              Showing {orders.orders.length} of {orders.total} orders.
            </p>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Item</th>
                    <th scope="col" className="numeric">
                      Total
                    </th>
                    <th scope="col">Status</th>
                    <th scope="col">Shipment</th>
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orders.orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customerName}</td>
                      <td>{order.item}</td>
                      <td className="numeric">
                        {formatCurrency(order.totalCents)}
                      </td>
                      <td>
                        <span className={`status-pill status-${order.status}`}>
                          {formatStatus(order.status)}
                        </span>
                      </td>
                      <td>
                        {order.shipment ? (
                          <>
                            <span
                              className={`status-pill status-${order.shipment.status}`}
                            >
                              {formatStatus(order.shipment.status)}
                            </span>
                            <span className="muted small block">
                              {order.shipment.carrier}
                            </span>
                          </>
                        ) : (
                          <span className="muted">Not booked</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="button-link"
                          onClick={() => setSelectedOrderId(order.id)}
                          aria-pressed={selectedOrderId === order.id}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {selectedOrderId && (
        <section className="card" aria-live="polite">
          <div className="card-heading">
            <h2>Order {selectedOrderId}</h2>
            <button
              type="button"
              className="button-link"
              onClick={() => setSelectedOrderId(null)}
            >
              Close
            </button>
          </div>

          {detailLoading && (
            <p className="muted" role="status">
              Loading order details...
            </p>
          )}

          {detailError && (
            <p className="error-banner" role="alert">
              {detailError}
            </p>
          )}

          {detail && (
            <div className="detail-grid">
              <dl className="facts">
                <div>
                  <dt>Customer</dt>
                  <dd>
                    {detail.customer.name} ({detail.customer.email})
                  </dd>
                </div>
                <div>
                  <dt>Tier</dt>
                  <dd>
                    {formatStatus(detail.customer.tier)} ·{" "}
                    {detail.customer.countryCode}
                  </dd>
                </div>
                <div>
                  <dt>Item</dt>
                  <dd>
                    {detail.item} × {detail.quantity}
                  </dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{formatCurrency(detail.totalCents)}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <span className={`status-pill status-${detail.status}`}>
                      {formatStatus(detail.status)}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Created</dt>
                  <dd>{formatDateTime(detail.createdAt)}</dd>
                </div>
              </dl>

              <div>
                <h3>Shipment history</h3>
                {detail.shipment ? (
                  <>
                    <p>
                      <strong>{detail.shipment.carrier}</strong> ·{" "}
                      {detail.shipment.trackingNumber}
                    </p>
                    <p className="muted">
                      {formatStatus(detail.shipment.status)} · ETA:{" "}
                      {formatDateTime(detail.shipment.eta)}
                    </p>
                    <ol className="timeline">
                      {detail.shipment.events.map((event) => (
                        <li key={`${event.at}-${event.label}`}>
                          <strong>{event.label}</strong>
                          <span className="muted small block">
                            {formatDateTime(event.at)} · {event.location}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <p className="muted">
                    No shipment has been booked for this order.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
