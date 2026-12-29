import { RoleGuard } from "@/components/auth/role-guard";
import { RagSafetyStatesView } from "@/features/ai/components/rag-safety-states-view";

export default function SafetyStatesPage() {
  return (
    <RoleGuard allowedRoles={["patient", "doctor", "pharmacist"]}>
      <RagSafetyStatesView />
    </RoleGuard>
  );
}
