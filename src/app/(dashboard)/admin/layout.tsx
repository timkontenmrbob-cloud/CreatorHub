"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardShell } from "@/components/dashboard/shell";
import { ADMIN_MENU } from "@/components/dashboard/menu";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRole="admin">
      <DashboardShell role="admin" menu={ADMIN_MENU}>
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
