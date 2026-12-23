import { createFileRoute } from "@tanstack/react-router";
import { apiHandlers } from "../../server/api";

export const Route = createFileRoute("/api/docs")({
  server: {
    handlers: {
      GET: () => apiHandlers.getDocs(),
    },
  },
});
