import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SocialView } from "@/components/dashboard/SocialView";

export const metadata = { title: "Social accounts · My account · Oaklen" };

// Figma "User dashboard_Social accounts" (desktop, tablet and mobile).
export default function SocialAccountsPage() {
  return (
    <DashboardShell active="Social accounts">
      <SocialView />
    </DashboardShell>
  );
}
