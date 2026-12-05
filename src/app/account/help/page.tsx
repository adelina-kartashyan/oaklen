import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { HelpView } from "@/components/dashboard/HelpView";

export const metadata = { title: "Help & FAQ · My account · Oaklen" };

// Figma "User dashboard_Help & FAQ" (desktop, tablet and mobile).
export default function AccountHelpPage() {
  return (
    <DashboardShell active="Help & FAQ">
      <HelpView />
    </DashboardShell>
  );
}
