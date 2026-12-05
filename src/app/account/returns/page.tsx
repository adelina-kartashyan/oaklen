import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ReturnsView } from "@/components/dashboard/ReturnsView";

export const metadata = { title: "Returns & claims · My account · Oaklen" };

// Figma "User dashboard_Return & claims" (desktop, tablet and mobile).
export default function ReturnsPage() {
  return (
    <DashboardShell active="Returns & claims">
      <ReturnsView />
    </DashboardShell>
  );
}
