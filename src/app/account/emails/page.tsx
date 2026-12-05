import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmailsView } from "@/components/dashboard/EmailsView";

export const metadata = { title: "Manage emails · My account · Oaklen" };

// Figma "User dashboard_manage emails" (desktop, tablet and mobile).
export default function ManageEmailsPage() {
  return (
    <DashboardShell active="Manage emails">
      <EmailsView />
    </DashboardShell>
  );
}
