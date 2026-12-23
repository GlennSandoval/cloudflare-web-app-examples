import type { ApiErrorResponse, OrderStatus } from "../lib/api-types";
import { ORDER_STATUSES } from "../lib/api-types";
import {
  type BffDependencies,
  defaultBffDependencies,
  getDashboard,
  getOrderDetail,
  listOrders,
} from "./bff";
import { renderSwaggerUi } from "./docs";
import { openApiDocument } from "./openapi";

const DEFAULT_ORDER_LIMIT = 20;
const MAX_ORDER_LIMIT = 50;
const NO_STORE_HEADERS = { "cache-control": "no-store" };

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: NO_STORE_HEADERS });
}

function errorResponse(
  status: number,
  code: string,
  message: string,
): Response {
  const body: ApiErrorResponse = { error: { code, message } };
  return jsonResponse(body, status);
}

function logError(route: string, error: unknown): void {
  console.error(
    JSON.stringify({
      event: "bff_api_error",
      route,
      message: error instanceof Error ? error.message : String(error),
    }),
  );
}

export interface ApiHandlers {
  getDashboard(): Promise<Response>;
  listOrders(request: Request): Promise<Response>;
  getOrderDetail(id: string): Promise<Response>;
  getOpenApi(): Response;
  getDocs(): Response;
}

export function createApiHandlers(
  deps: BffDependencies = defaultBffDependencies,
): ApiHandlers {
  return {
    async getDashboard() {
      try {
        return jsonResponse(await getDashboard(deps));
      } catch (error) {
        logError("GET /api/dashboard", error);
        return errorResponse(
          500,
          "INTERNAL_ERROR",
          "Unable to load dashboard data.",
        );
      }
    },

    async listOrders(request) {
      try {
        const url = new URL(request.url);
        const statusParam = url.searchParams.get("status");
        let status: OrderStatus | null = null;

        if (statusParam !== null) {
          if (!ORDER_STATUSES.includes(statusParam as OrderStatus)) {
            return errorResponse(
              400,
              "INVALID_STATUS",
              `Unknown order status. Expected one of: ${ORDER_STATUSES.join(", ")}.`,
            );
          }
          status = statusParam as OrderStatus;
        }

        const limitParam = url.searchParams.get("limit");
        let limit = DEFAULT_ORDER_LIMIT;
        if (limitParam !== null) {
          const parsed = Number(limitParam);
          if (
            !Number.isInteger(parsed) ||
            parsed < 1 ||
            parsed > MAX_ORDER_LIMIT
          ) {
            return errorResponse(
              400,
              "INVALID_LIMIT",
              `The limit must be an integer between 1 and ${MAX_ORDER_LIMIT}.`,
            );
          }
          limit = parsed;
        }

        return jsonResponse(await listOrders({ status, limit }, deps));
      } catch (error) {
        logError("GET /api/orders", error);
        return errorResponse(500, "INTERNAL_ERROR", "Unable to load orders.");
      }
    },

    async getOrderDetail(id) {
      try {
        const order = await getOrderDetail(id, deps);
        if (!order) {
          return errorResponse(
            404,
            "ORDER_NOT_FOUND",
            `Order "${id}" was not found.`,
          );
        }
        return jsonResponse(order);
      } catch (error) {
        logError("GET /api/orders/:id", error);
        return errorResponse(
          500,
          "INTERNAL_ERROR",
          "Unable to load the order.",
        );
      }
    },

    getOpenApi() {
      return jsonResponse(openApiDocument);
    },

    getDocs() {
      return new Response(renderSwaggerUi(), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-cache",
        },
      });
    },
  };
}

export const apiHandlers = createApiHandlers();
