import type { MedicalRecordItem } from "./patient-types";
import { MedicalService } from "./medical-service";
import {
  DiagnosesService,
  LabTestsService,
  PrescriptionService,
  RadiologyTestsService,
} from "./index";

/**
 * Deletes a medical record item using the backend endpoint matching its recordType.
 * OTC records are pharmacist-dispensed and cannot be deleted from patient/doctor record lists.
 */
export async function deleteMedicalRecordByType(
  record: MedicalRecordItem
): Promise<boolean> {
  const id = record.recordId ?? Number(String(record.id).replace(/^[a-z]+-/i, ""));
  if (!Number.isFinite(id) || id <= 0) {
    throw new Error("Invalid backend record ID for deletion.");
  }

  switch (record.recordType) {
    case "LabTests":
      return LabTestsService.delete(id);
    case "RadiologyTests":
      return RadiologyTestsService.delete(id);
    case "MedicalDiagnoses":
      return DiagnosesService.delete(id);
    case "Prescription":
      return PrescriptionService.deletePrescription(id);
    case "MedicalHistory":
      return MedicalService.deleteMedicalHistory(id);
    case "PastMedicalHistory":
      return MedicalService.deletePastMedicalHistory(id);
    case "OTC":
      throw new Error(
        "OTC dispensing records are pharmacy-audited and cannot be deleted here."
      );
    default:
      if (record.category === "labs") return LabTestsService.delete(id);
      if (record.category === "radiology") return RadiologyTestsService.delete(id);
      if (record.category === "diagnoses") return DiagnosesService.delete(id);
      if (record.category === "prescriptions") return PrescriptionService.deletePrescription(id);
      if (record.category === "history") return MedicalService.deletePastMedicalHistory(id);
      throw new Error("Deletion is not supported for this record category.");
  }
}
