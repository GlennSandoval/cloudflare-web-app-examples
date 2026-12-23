import { createFileRoute } from "@tanstack/react-router";
import { apiHandlers } from "../../server/api";

export const Route = createFileRoute("/api/openapi.json")({
  server: {
    handlers: {
      GET: () => apiHandlers.getOpenApi(),
    },
  },
});
