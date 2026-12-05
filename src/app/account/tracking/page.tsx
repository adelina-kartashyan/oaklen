import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { TrackingView } from "@/components/dashboard/TrackingView";

export const metadata = { title: "Track deliveries · My account · Oaklen" };

// Figma "User dashboard_tracking" (desktop, tablet and mobile).
export default function TrackingPage() {
  return (
    <DashboardShell active="Track deliveries">
      <TrackingView />
    </DashboardShell>
  );
}
