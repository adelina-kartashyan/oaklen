import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { OrdersView } from "@/components/dashboard/OrdersView";

export const metadata = { title: "Orders · My account · Oaklen" };

// Figma "User dashboard_orders" (desktop, tablet and mobile).
export default function OrdersPage() {
  return (
    <DashboardShell active="Orders">
      <OrdersView />
    </DashboardShell>
  );
}
