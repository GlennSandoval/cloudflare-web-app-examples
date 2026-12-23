import { createFileRoute } from "@tanstack/react-router";
import { OrdersView } from "../components/OrdersView";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  return <OrdersView />;
}
