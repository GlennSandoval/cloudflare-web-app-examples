import { createFileRoute } from "@tanstack/react-router";
import { apiHandlers } from "../../server/api";

export const Route = createFileRoute("/api/dashboard")({
  server: {
    handlers: {
      GET: () => apiHandlers.getDashboard(),
    },
  },
});
