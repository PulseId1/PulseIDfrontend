import React from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { MobileBottomNav } from "@/features/patient/components/mobile-bottom-nav";

export const instant = false;

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["patient"]}>
      <div className="pb-20 lg:pb-0 min-h-screen flex flex-col">
        {children}
      </div>
      <MobileBottomNav />
    </RoleGuard>
  );
}
