import type {
  ApiErrorResponse,
  DashboardResponse,
  OrderDetail,
  OrderStatus,
  OrdersResponse,
} from "./api-types";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return false;
  }

  const error = value.error;
  if (typeof error !== "object" || error === null) {
    return false;
  }

  return (
    "code" in error &&
    typeof error.code === "string" &&
    "message" in error &&
    typeof error.message === "string"
  );
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const body: unknown = await response.json();
    if (isApiErrorResponse(body)) {
      return new ApiError(response.status, body.error.code, body.error.message);
    }
  } catch {
    // The response was not JSON; fall through to the generic error.
  }

  return new ApiError(
    response.status,
    "HTTP_ERROR",
    `Request failed with status ${response.status}.`,
  );
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  const body: unknown = await response.json();
  return body as T;
}

export function getDashboard(): Promise<DashboardResponse> {
  return getJson<DashboardResponse>("/api/dashboard");
}

export function getOrders(
  status: OrderStatus | null = null,
  limit?: number,
): Promise<OrdersResponse> {
  const params = new URLSearchParams();
  if (status) {
    params.set("status", status);
  }
  if (limit !== undefined) {
    params.set("limit", String(limit));
  }

  const query = params.toString();
  return getJson<OrdersResponse>(`/api/orders${query ? `?${query}` : ""}`);
}

export function getOrder(id: string): Promise<OrderDetail> {
  return getJson<OrderDetail>(`/api/orders/${encodeURIComponent(id)}`);
}
