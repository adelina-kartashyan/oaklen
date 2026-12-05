import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AddressView } from "@/components/dashboard/AddressView";

export const metadata = { title: "Address book · My account · Oaklen" };

// Figma "User dashboard_Address book" (desktop, tablet and mobile).
export default function AddressBookPage() {
  return (
    <DashboardShell active="Address book">
      <AddressView />
    </DashboardShell>
  );
}
