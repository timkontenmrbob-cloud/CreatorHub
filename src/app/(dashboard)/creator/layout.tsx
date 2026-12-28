"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardShell } from "@/components/dashboard/shell";
import { CREATOR_MENU } from "@/components/dashboard/menu";

export default function CreatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRole="creator">
      <DashboardShell role="creator" menu={CREATOR_MENU}>
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
