import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { WishlistView } from "@/components/dashboard/WishlistView";

export const metadata = { title: "Wishlist · My account · Oaklen" };

// Figma "User dashboard_Wishlist" (desktop, tablet and mobile).
export default function WishlistPage() {
  return (
    <DashboardShell active="Wishlist">
      <WishlistView />
    </DashboardShell>
  );
}
