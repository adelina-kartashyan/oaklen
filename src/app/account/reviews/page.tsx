import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ReviewsView } from "@/components/dashboard/ReviewsView";

export const metadata = { title: "Reviews · My account · Oaklen" };

// Figma "User dashboard_Reviews" (desktop, tablet and mobile).
export default function ReviewsPage() {
  return (
    <DashboardShell active="Reviews">
      <ReviewsView />
    </DashboardShell>
  );
}
