import { createFileRoute } from "@tanstack/react-router";
import { apiHandlers } from "../../server/api";

export const Route = createFileRoute("/api/orders")({
  server: {
    handlers: {
      GET: ({ request }) => apiHandlers.listOrders(request),
    },
  },
});
