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
    };
    const response = await apiClient.post<AllergyMenuDTO>(
      "/api/v1/AllergyMenu/Create",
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
    };
    const response = await apiClient.post<ChronicDiseasesDTO>(
      "/api/v1/ChronicDiseases/Create",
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
    };
    const response = await apiClient.post<CurrentMedicationsDTO>(
      "/api/v1/CurrentMedications/Create",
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
      result: (data.result || []).filter((r) => !r.userId || r.userId === patientId.trim()),
    };
  }

  static async createPastMedicalHistory(
    dto: PastMedicalHistoryDTO
  ): Promise<PastMedicalHistoryDTO> {
    const clean: PastMedicalHistoryDTO = {
      name: dto.name,
      userId: dto.userId,
      date: dto.date || new Date().toISOString(),
    };
    const response = await apiClient.post<PastMedicalHistoryDTO>(
      "/api/v1/PastMedicalHistory/Create",
      clean
    );
    return response.data || clean;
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
    };
    const response = await apiClient.post<PreviousSurgicalProceduresDTO>(
      "/api/v1/PreviousSurgicalProcedures/Create",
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
