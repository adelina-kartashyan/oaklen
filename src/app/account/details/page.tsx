import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AccountView } from "@/components/dashboard/AccountView";

export const metadata = { title: "Account details · My account · Oaklen" };

// Figma "User dashboard_account" (desktop, tablet and mobile).
export default function AccountDetailsPage() {
  return (
    <DashboardShell active="Account details">
      <AccountView />
    </DashboardShell>
  );
}
