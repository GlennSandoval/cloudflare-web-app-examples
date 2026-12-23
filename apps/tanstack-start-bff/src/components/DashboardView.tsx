import { useEffect, useState } from "react";
import { ApiError, getDashboard } from "../lib/api-client";
import type { DashboardResponse } from "../lib/api-types";
import {
  formatCurrency,
  formatDateTime,
  formatPercent,
  formatStatus,
} from "../lib/format";

export function DashboardView() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    getDashboard()
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : "Unable to load dashboard data.",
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
  }, [reloadKey]);

  function reload() {
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="stack">
      <section className="hero hero-with-actions">
        <div>
          <p className="eyebrow">Backend for frontend</p>
          <h1>Order operations dashboard</h1>
          <p className="lede">
            The React client reads this view from a Worker REST API. The BFF
            joins mock database records with a mock backend API, then computes
            metrics in the Worker.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="button"
            onClick={reload}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          <a
            className="button button-secondary"
            href="/api/docs"
            target="_blank"
            rel="noreferrer"
          >
            Swagger docs
          </a>
        </div>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="button-link" onClick={reload}>
            Retry
          </button>
        </div>
      )}

      {!data && loading && (
        <p className="muted" role="status">
          Loading dashboard...
        </p>
      )}

      {data && (
        <div className="dashboard-grid">
          <section className="card" aria-labelledby="metrics-heading">
            <h2 id="metrics-heading">Key metrics</h2>
            <dl className="metrics">
              <div className="metric">
                <dt>Recognised revenue</dt>
                <dd>{formatCurrency(data.metrics.recognisedRevenueCents)}</dd>
              </div>
              <div className="metric">
                <dt>Orders</dt>
                <dd>{data.metrics.totalOrders}</dd>
              </div>
              <div className="metric">
                <dt>Fulfilment rate</dt>
                <dd>{formatPercent(data.metrics.fulfilmentRate)}</dd>
              </div>
              <div className="metric">
                <dt>At-risk shipments</dt>
                <dd>{data.metrics.atRiskShipments}</dd>
              </div>
            </dl>
            <p className="muted small">
              Computed by the Worker at {formatDateTime(data.generatedAt)} from
              mock database and backend API calls.
            </p>
          </section>

          <div className="two-column">
            <section className="card" aria-labelledby="status-heading">
              <h2 id="status-heading">Orders by status</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Status</th>
                      <th scope="col" className="numeric">
                        Orders
                      </th>
                      <th scope="col" className="numeric">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.statusBreakdown.map((row) => (
                      <tr key={row.status}>
                        <td>
                          <span className={`status-pill status-${row.status}`}>
                            {formatStatus(row.status)}
                          </span>
                        </td>
                        <td className="numeric">{row.orders}</td>
                        <td className="numeric">
                          {formatCurrency(row.totalCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card" aria-labelledby="customers-heading">
              <h2 id="customers-heading">Top customers</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Customer</th>
                      <th scope="col" className="numeric">
                        Orders
                      </th>
                      <th scope="col" className="numeric">
                        Revenue
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topCustomers.map((customer) => (
                      <tr key={customer.customerId}>
                        <td>
                          {customer.customerName}
                          <span className="muted small block">
                            {formatStatus(customer.tier)}
                          </span>
                        </td>
                        <td className="numeric">{customer.orders}</td>
                        <td className="numeric">
                          {formatCurrency(customer.revenueCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="card" aria-labelledby="risk-heading">
            <h2 id="risk-heading">At-risk shipments</h2>
            {data.atRiskOrders.length === 0 ? (
              <p className="muted">No shipments need attention.</p>
            ) : (
              <ul className="risk-list">
                {data.atRiskOrders.map((item) => (
                  <li key={item.orderId}>
                    <div className="risk-heading">
                      <strong>{item.orderId}</strong>
                      <span
                        className={`status-pill status-${item.shipmentStatus}`}
                      >
                        {formatStatus(item.shipmentStatus)}
                      </span>
                    </div>
                    <p className="muted">
                      {item.customerName} · {item.reason}
                    </p>
                    <p className="muted small">
                      ETA: {formatDateTime(item.eta)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
