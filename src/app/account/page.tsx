import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { HomeView } from "@/components/dashboard/HomeView";

export const metadata = { title: "My account · Oaklen" };

// Figma "User dashboard_home" (desktop, tablet and mobile).
export default function AccountHomePage() {
  return (
    <DashboardShell active="Home">
      <HomeView />
    </DashboardShell>
  );
}
