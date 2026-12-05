import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PasswordView } from "@/components/dashboard/PasswordView";

export const metadata = { title: "Change password · My account · Oaklen" };

// Figma "User dashboard_Change password" (desktop, tablet and mobile).
export default function ChangePasswordPage() {
  return (
    <DashboardShell active="Change password">
      <PasswordView />
    </DashboardShell>
  );
}
