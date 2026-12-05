import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SettingsView } from "@/components/dashboard/SettingsView";

export const metadata = { title: "Settings · My account · Oaklen" };

export default function AccountSettingsPage() {
  return (
    <DashboardShell active="Settings">
      <SettingsView />
    </DashboardShell>
  );
}
