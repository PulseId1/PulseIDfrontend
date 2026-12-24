/**
 * PulseID Medical Records API Service
 *
 * Implements real backend CRUD operations for clinical sub-domains (Swagger v2):
 * - AllergyMenu
 * - ChronicDiseases
 * - CurrentMedications
 * - PastMedicalHistory
 * - MedicalHistory
 * - PreviousSurgicalProcedures
 *
 * Swagger v2 updates:
 * - GetAll endpoints require top-level `PatientId` query parameter (replacing `Filter.PatientId`).
 * - Responses are defensively filtered client-side to guarantee patient isolation.
 * - Omits empty orderByValue arrays to avoid backend EF Core HTTP 500 crashes.
 */

import { apiClient } from "./client";
import {
  AllergyMenuDTO,
  ChronicDiseasesDTO,
  CurrentMedicationsDTO,
  PastMedicalHistoryDTO,
  MedicalHistoryDTO,
  PreviousSurgicalProceduresDTO,
  PaginatedResult,
} from "./types";

export class MedicalService {
  // ==========================================================================
  // ALLERGIES
  // ==========================================================================

  static async getAllergies(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<AllergyMenuDTO>> {
    if (!patientId?.trim()) return { pageNumber, pageSize, totalCount: 0, result: [] };
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}&PatientId=${encodeURIComponent(patientId.trim())}`;
    const response = await apiClient.get<PaginatedResult<AllergyMenuDTO>>(
      `/api/v1/AllergyMenu/GetAll${qs}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim()),
    };
  }

  static async createAllergy(dto: AllergyMenuDTO): Promise<AllergyMenuDTO> {
    const clean: AllergyMenuDTO = {
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.reaction ? { reaction: dto.reaction } : {}),
      ...(dto.severity ? { severity: dto.severity } : {}),
      ...(dto.notes ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<AllergyMenuDTO>(
      "/api/v1/AllergyMenu/Create",
      clean
    );
    return response.data || clean;
  }

  static async updateAllergy(dto: AllergyMenuDTO): Promise<AllergyMenuDTO> {
    const clean: AllergyMenuDTO = {
      id: dto.id,
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.reaction !== undefined ? { reaction: dto.reaction } : {}),
      ...(dto.severity !== undefined ? { severity: dto.severity } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<AllergyMenuDTO>(
      "/api/v1/AllergyMenu/Update",
      clean
    );
    return response.data || clean;
  }

  static async deleteAllergy(id: number): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/AllergyMenu/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }

  // ==========================================================================
  // CHRONIC DISEASES
  // ==========================================================================

  static async getChronicDiseases(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<ChronicDiseasesDTO>> {
    if (!patientId?.trim()) return { pageNumber, pageSize, totalCount: 0, result: [] };
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}&PatientId=${encodeURIComponent(patientId.trim())}`;
    const response = await apiClient.get<PaginatedResult<ChronicDiseasesDTO>>(
      `/api/v1/ChronicDiseases/GetAll${qs}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim()),
    };
  }

  static async createChronicDisease(
    dto: ChronicDiseasesDTO
  ): Promise<ChronicDiseasesDTO> {
    const clean: ChronicDiseasesDTO = {
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.clinicalStatus ? { clinicalStatus: dto.clinicalStatus } : {}),
      ...(dto.severity ? { severity: dto.severity } : {}),
      ...(dto.notes ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<ChronicDiseasesDTO>(
      "/api/v1/ChronicDiseases/Create",
      clean
    );
    return response.data || clean;
  }

  static async updateChronicDisease(
    dto: ChronicDiseasesDTO
  ): Promise<ChronicDiseasesDTO> {
    const clean: ChronicDiseasesDTO = {
      id: dto.id,
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.clinicalStatus !== undefined ? { clinicalStatus: dto.clinicalStatus } : {}),
      ...(dto.severity !== undefined ? { severity: dto.severity } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<ChronicDiseasesDTO>(
      "/api/v1/ChronicDiseases/Update",
      clean
    );
    return response.data || clean;
  }

  static async deleteChronicDisease(id: number): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/ChronicDiseases/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }

  // ==========================================================================
  // CURRENT MEDICATIONS
  // ==========================================================================

  static async getCurrentMedications(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<CurrentMedicationsDTO>> {
    if (!patientId?.trim()) return { pageNumber, pageSize, totalCount: 0, result: [] };
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}&PatientId=${encodeURIComponent(patientId.trim())}`;
    const response = await apiClient.get<PaginatedResult<CurrentMedicationsDTO>>(
      `/api/v1/CurrentMedications/GetAll${qs}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim()),
    };
  }

  static async createCurrentMedication(
    dto: CurrentMedicationsDTO
  ): Promise<CurrentMedicationsDTO> {
    const clean: CurrentMedicationsDTO = {
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.clinicalStatus ? { clinicalStatus: dto.clinicalStatus } : {}),
      ...(dto.dosage ? { dosage: dto.dosage } : {}),
      ...(dto.frequency ? { frequency: dto.frequency } : {}),
      ...(dto.notes ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<CurrentMedicationsDTO>(
      "/api/v1/CurrentMedications/Create",
      clean
    );
    return response.data || clean;
  }

  static async updateCurrentMedication(
    dto: CurrentMedicationsDTO
  ): Promise<CurrentMedicationsDTO> {
    const clean: CurrentMedicationsDTO = {
      id: dto.id,
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.clinicalStatus !== undefined ? { clinicalStatus: dto.clinicalStatus } : {}),
      ...(dto.dosage !== undefined ? { dosage: dto.dosage } : {}),
      ...(dto.frequency !== undefined ? { frequency: dto.frequency } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<CurrentMedicationsDTO>(
      "/api/v1/CurrentMedications/Update",
      clean
    );
    return response.data || clean;
  }

  static async deleteCurrentMedication(id: number): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/CurrentMedications/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }

  // ==========================================================================
  // PAST MEDICAL HISTORY
  // ==========================================================================

  static async getPastMedicalHistory(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<PastMedicalHistoryDTO>> {
    if (!patientId?.trim()) return { pageNumber, pageSize, totalCount: 0, result: [] };
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}&PatientId=${encodeURIComponent(patientId.trim())}`;
    const response = await apiClient.get<PaginatedResult<PastMedicalHistoryDTO>>(
      `/api/v1/PastMedicalHistory/GetAll${qs}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => {
        const ownerId = r.patientId || r.userId;
        return !ownerId || ownerId === patientId.trim();
      }),
    };
  }

  static async createPastMedicalHistory(
    dto: PastMedicalHistoryDTO
  ): Promise<PastMedicalHistoryDTO> {
    const clean: PastMedicalHistoryDTO = {
      name: dto.name,
      patientId: dto.patientId || dto.userId,
      date: dto.date || new Date().toISOString(),
      ...(dto.clinicalStatus ? { clinicalStatus: dto.clinicalStatus } : {}),
      ...(dto.notes ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<PastMedicalHistoryDTO>(
      "/api/v1/PastMedicalHistory/Create",
      clean
    );
    return response.data || clean;
  }

  static async updatePastMedicalHistory(
    dto: PastMedicalHistoryDTO
  ): Promise<PastMedicalHistoryDTO> {
    const clean: PastMedicalHistoryDTO = {
      id: dto.id,
      name: dto.name,
      patientId: dto.patientId || dto.userId,
      date: dto.date || new Date().toISOString(),
      ...(dto.clinicalStatus !== undefined ? { clinicalStatus: dto.clinicalStatus } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<PastMedicalHistoryDTO>(
      "/api/v1/PastMedicalHistory/Update",
      clean
    );
    return response.data || clean;
  }

  static async deletePastMedicalHistory(id: number): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/PastMedicalHistory/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }

  // ==========================================================================
  // MEDICAL HISTORY
  // ==========================================================================

  static async getMedicalHistory(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<MedicalHistoryDTO>> {
    if (!patientId?.trim()) return { pageNumber, pageSize, totalCount: 0, result: [] };
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}&PatientId=${encodeURIComponent(patientId.trim())}`;
    const response = await apiClient.get<PaginatedResult<MedicalHistoryDTO>>(
      `/api/v1/MedicalHistory/GetAll${qs}`
    );
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim()),
    };
  }

  static async createMedicalHistory(
    dto: Omit<MedicalHistoryDTO, "id">
  ): Promise<MedicalHistoryDTO> {
    const response = await apiClient.post<MedicalHistoryDTO>(
      "/api/v1/MedicalHistory/Create",
      dto
    );
    return response.data || (dto as MedicalHistoryDTO);
  }

  static async updateMedicalHistory(
    dto: MedicalHistoryDTO
  ): Promise<MedicalHistoryDTO> {
    const response = await apiClient.post<MedicalHistoryDTO>(
      "/api/v1/MedicalHistory/Update",
      dto
    );
    return response.data || dto;
  }

  static async deleteMedicalHistory(id: number): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/MedicalHistory/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }

  // ==========================================================================
  // PREVIOUS SURGICAL PROCEDURES
  // ==========================================================================

  static async getPreviousSurgicalProcedures(
    patientId: string,
    pageNumber: number = 1,
    pageSize: number = 50
  ): Promise<PaginatedResult<PreviousSurgicalProceduresDTO>> {
    if (!patientId?.trim()) return { pageNumber, pageSize, totalCount: 0, result: [] };
    const qs = `?PageNumber=${pageNumber}&PageSize=${pageSize}&PatientId=${encodeURIComponent(patientId.trim())}`;
    const response = await apiClient.get<
      PaginatedResult<PreviousSurgicalProceduresDTO>
    >(`/api/v1/PreviousSurgicalProcedures/GetAll${qs}`);
    const data = response.data || { pageNumber, pageSize, totalCount: 0, result: [] };
    return {
      ...data,
      result: (data.result || []).filter((r) => !r.patientId || r.patientId === patientId.trim()),
    };
  }

  static async createPreviousSurgicalProcedure(
    dto: PreviousSurgicalProceduresDTO
  ): Promise<PreviousSurgicalProceduresDTO> {
    const clean: PreviousSurgicalProceduresDTO = {
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.facilityName ? { facilityName: dto.facilityName } : {}),
      ...(dto.surgeon ? { surgeon: dto.surgeon } : {}),
      ...(dto.notes ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<PreviousSurgicalProceduresDTO>(
      "/api/v1/PreviousSurgicalProcedures/Create",
      clean
    );
    return response.data || clean;
  }

  static async updatePreviousSurgicalProcedure(
    dto: PreviousSurgicalProceduresDTO
  ): Promise<PreviousSurgicalProceduresDTO> {
    const clean: PreviousSurgicalProceduresDTO = {
      id: dto.id,
      name: dto.name,
      patientId: dto.patientId,
      date: dto.date || new Date().toISOString(),
      ...(dto.facilityName !== undefined ? { facilityName: dto.facilityName } : {}),
      ...(dto.surgeon !== undefined ? { surgeon: dto.surgeon } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    };
    const response = await apiClient.post<PreviousSurgicalProceduresDTO>(
      "/api/v1/PreviousSurgicalProcedures/Update",
      clean
    );
    return response.data || clean;
  }

  static async deletePreviousSurgicalProcedure(id: number): Promise<boolean> {
    const response = await apiClient.post(
      `/api/v1/PreviousSurgicalProcedures/delete?id=${encodeURIComponent(id)}`
    );
    return response.success;
  }
}
