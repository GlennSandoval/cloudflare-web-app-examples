import { createFileRoute } from "@tanstack/react-router";
import { apiHandlers } from "../../../server/api";

export const Route = createFileRoute("/api/orders/$id")({
  server: {
    handlers: {
      GET: ({ params }) => apiHandlers.getOrderDetail(params.id),
    },
  },
});
