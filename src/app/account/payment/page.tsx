import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PaymentView } from "@/components/dashboard/PaymentView";

export const metadata = { title: "Payment methods · My account · Oaklen" };

// Figma "User dashboard_Payment Methods" (desktop, tablet and mobile).
export default function PaymentMethodsPage() {
  return (
    <DashboardShell active="Payment methods">
      <PaymentView />
    </DashboardShell>
  );
}
