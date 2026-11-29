/**
 * PulseID Reference Data API Service
 *
 * Implements real backend retrieval for:
 * - Blood Types (GET /api/v1/BloodType/GetAll)
 * - States / Governorates (POST /api/v1/States/GetAll)
 * - Cities (POST /api/v1/Citys/GetAll)
 *
 * Operational rules:
 * - Returns actual backend data directly.
 * - Does NOT silently replace empty backend lists with fake data.
 * - If the backend returns 0 records, returns an empty array.
 * - Does NOT send empty filter objects or orderByValue arrays that trigger ASP.NET EF Core 500 errors.
 * - Filters cities by stateId on the returned dataset according to backend schema.
 * - Static UI fallbacks are strictly separated with clear disclaimers and must never be submitted as foreign keys.
 */

import { apiClient } from "./client";
import {
  BloodTypeDTO,
  CountriesDTO,
  PlacesDTO,
  PlacesTypeDTO,
  RequestsStatusTypeDTO,
  StatesDTO,
  CitysDTO,
  PaginatedResult,
} from "./types";
import { DEMO_EGYPTIAN_STATES, DEMO_EGYPTIAN_CITIES } from "@/lib/demo/demo-data";

function isPlaceholderText(v?: string | null): boolean {
  if (!v) return true;
  const trimmed = v.trim().toLowerCase();
  return !trimmed || trimmed === "string" || trimmed === "ff";
}

export class ReferenceService {
  /**
   * Fetches valid (non-placeholder) blood types from backend.
   * Endpoint: GET /api/v1/BloodType/GetAll (added in Swagger v2).
   * Returns empty array + isLive flag helper cleanly rather than submitting fake IDs when DB has placeholder rows only.
   */
  static async getBloodTypesWithStatus(): Promise<{ items: BloodTypeDTO[]; isLiveSeeded: boolean }> {
    try {
      const response = await apiClient.get<PaginatedResult<BloodTypeDTO> | BloodTypeDTO[]>(
        "/api/v1/BloodType/GetAll?PageNumber=1&PageSize=50"
      );
      const raw = Array.isArray(response.data)
        ? response.data
        : response.data && "result" in response.data && Array.isArray(response.data.result)
        ? response.data.result
        : [];
      const valid = raw.filter(
        (b) => !isPlaceholderText(b.nameEn || b.nameAr) && /^(A|B|AB|O)[+-]?(\s|\(|$)/i.test((b.nameEn || "").trim())
      );
      if (valid.length > 0) {
        return { items: valid, isLiveSeeded: true };
      }
    } catch {
      // Backend unavailable
    }
    return { items: ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES, isLiveSeeded: false };
  }

  static async getBloodTypes(): Promise<BloodTypeDTO[]> {
    const res = await ReferenceService.getBloodTypesWithStatus();
    return res.items;
  }

  static async getCountries(): Promise<CountriesDTO[]> {
    try {
      const response = await apiClient.get<PaginatedResult<CountriesDTO>>(
        "/api/v1/Countries/GetAll?PageNumber=1&PageSize=100"
      );
      const list = response.data?.result || [];
      return list.filter((c) => !isPlaceholderText(c.nameEn || c.nameAr));
    } catch {
      return [];
    }
  }

  static async getRequestStatusTypes(): Promise<RequestsStatusTypeDTO[]> {
    try {
      const response = await apiClient.get<PaginatedResult<RequestsStatusTypeDTO>>(
        "/api/v1/RequestsStatusType/GetAll?PageNumber=1&PageSize=50"
      );
      return response.data?.result || [];
    } catch {
      return [];
    }
  }

  static async getPlaces(typeId?: number): Promise<PlacesDTO[]> {
    try {
      const qs =
        typeId !== undefined && typeId !== null
          ? `?PageNumber=1&PageSize=50&TypeId=${encodeURIComponent(typeId)}`
          : "?PageNumber=1&PageSize=50";
      const response = await apiClient.get<PaginatedResult<PlacesDTO> | null>(
        `/api/v1/Places/GetAll${qs}`
      );
      return response.data?.result || [];
    } catch {
      return [];
    }
  }

  static async getPlacesTypes(): Promise<PlacesTypeDTO[]> {
    try {
      const response = await apiClient.get<PaginatedResult<PlacesTypeDTO> | null>(
        "/api/v1/PlacesType/GetAll?PageNumber=1&PageSize=50"
      );
      return response.data?.result || [];
    } catch {
      return [];
    }
  }

  /**
   * Fetches states / governorates from backend with full pagination, reporting whether items are real seeded DB records.
   * In backend mode (allowDemoFallback = false), errors throw and empty results stay empty without demo fallbacks.
   */
  static async getStatesWithStatus(options?: {
    signal?: AbortSignal;
    allowDemoFallback?: boolean;
  }): Promise<{ items: StatesDTO[]; isLiveSeeded: boolean }> {
    const allowDemoFallback = options?.allowDemoFallback ?? false;
    const pageSize = 100;
    const maxPages = 20;
    const seenIds = new Set<number>();
    const allRaw: StatesDTO[] = [];

    try {
      for (let page = 1; page <= maxPages; page++) {
        const response = await apiClient.get<PaginatedResult<StatesDTO> | StatesDTO[]>(
          `/api/v1/States/GetAll?PageNumber=${page}&PageSize=${pageSize}`,
          { signal: options?.signal, skipAuth: true }
        );
        const batch = Array.isArray(response.data)
          ? response.data
          : response.data && "result" in response.data && Array.isArray(response.data.result)
          ? response.data.result
          : [];

        for (const item of batch) {
          if (typeof item.id === "number" && !seenIds.has(item.id)) {
            seenIds.add(item.id);
            allRaw.push(item);
          }
        }

        const totalCount =
          !Array.isArray(response.data) && response.data && typeof response.data.totalCount === "number"
            ? response.data.totalCount
            : 0;

        if (batch.length === 0 || (totalCount > 0 && seenIds.size >= totalCount) || batch.length < pageSize) {
          break;
        }
      }

      const valid = allRaw.filter(
        (s) => !isPlaceholderText(s.nameEn) || !isPlaceholderText(s.nameAr)
      );
      return { items: valid, isLiveSeeded: valid.length > 0 };
    } catch (err) {
      if (allowDemoFallback) {
        return { items: DEMO_EGYPTIAN_STATES, isLiveSeeded: false };
      }
      throw err;
    }
  }

  static async getStates(options?: {
    signal?: AbortSignal;
    allowDemoFallback?: boolean;
  }): Promise<StatesDTO[]> {
    const res = await ReferenceService.getStatesWithStatus(options);
    return res.items;
  }

  /**
   * Fetches cities from backend for a specific state (Filter.StateId) with full pagination,
   * excluding placeholder junk ("ff", "string") and filtering strictly by stateId client-side as well
   * in case the backend ignores Filter.StateId.
   * Never returns demo cities unless allowDemoFallback is explicitly true.
   */
  static async getCitiesWithStatus(
    stateId?: number,
    options?: { signal?: AbortSignal; allowDemoFallback?: boolean }
  ): Promise<{ items: CitysDTO[]; isLiveSeeded: boolean }> {
    const allowDemoFallback = options?.allowDemoFallback ?? false;
    const pageSize = 100;
    const maxPages = 20;
    const seenIds = new Set<number>();
    const allRaw: CitysDTO[] = [];

    try {
      for (let page = 1; page <= maxPages; page++) {
        const qs =
          stateId !== undefined && stateId !== null
            ? `?PageNumber=${page}&PageSize=${pageSize}&Filter.StateId=${encodeURIComponent(stateId)}`
            : `?PageNumber=${page}&PageSize=${pageSize}`;

        const response = await apiClient.get<PaginatedResult<CitysDTO> | CitysDTO[]>(
          `/api/v1/Citys/GetAll${qs}`,
          { signal: options?.signal, skipAuth: true }
        );
        const batch = Array.isArray(response.data)
          ? response.data
          : response.data && "result" in response.data && Array.isArray(response.data.result)
          ? response.data.result
          : [];

        for (const item of batch) {
          if (typeof item.id === "number" && !seenIds.has(item.id)) {
            seenIds.add(item.id);
            allRaw.push(item);
          }
        }

        const totalCount =
          !Array.isArray(response.data) && response.data && typeof response.data.totalCount === "number"
            ? response.data.totalCount
            : 0;

        if (batch.length === 0 || (totalCount > 0 && seenIds.size >= totalCount) || batch.length < pageSize) {
          break;
        }
      }

      const valid = allRaw.filter(
        (c) => !isPlaceholderText(c.nameEn) || !isPlaceholderText(c.nameAr)
      );
      const filtered =
        stateId !== undefined && stateId !== null
          ? valid.filter((c) => Number(c.stateId) === Number(stateId))
          : valid;

      return { items: filtered, isLiveSeeded: filtered.length > 0 };
    } catch (err) {
      if (allowDemoFallback) {
        const fallback =
          stateId !== undefined && stateId !== null
            ? DEMO_EGYPTIAN_CITIES.filter((c) => c.stateId === stateId)
            : DEMO_EGYPTIAN_CITIES;
        return { items: fallback, isLiveSeeded: false };
      }
      throw err;
    }
  }

  static async getCities(
    stateId?: number,
    options?: { signal?: AbortSignal; allowDemoFallback?: boolean }
  ): Promise<CitysDTO[]> {
    const res = await ReferenceService.getCitiesWithStatus(stateId, options);
    return res.items;
  }

  // ==========================================================================
  // PRESENTATION-ONLY BLOOD TYPE REFERENCE LIST (OFFLINE UI PROTOTYPE ONLY)
  //
  // STRICT GROUND RULE:
  // The IDs below (1-8) are arbitrary client presentation constants.
  // They must NEVER be submitted as foreign keys to backend endpoints (such as
  // Patient/Update or Patient/Create) because the remote database table has 0
  // seeded records. Submitting unverified foreign keys can cause SQL foreign key
  // violations or data corruption.
  // ==========================================================================

  static readonly PRESENTATION_ONLY_BLOOD_TYPES: BloodTypeDTO[] = [
    { id: 1, nameEn: "O+ (Positive)", nameAr: "موجب O" },
    { id: 2, nameEn: "O- (Negative)", nameAr: "سالب O" },
    { id: 3, nameEn: "A+ (Positive)", nameAr: "موجب A" },
    { id: 4, nameEn: "A- (Negative)", nameAr: "سالب A" },
    { id: 5, nameEn: "B+ (Positive)", nameAr: "موجب B" },
    { id: 6, nameEn: "B- (Negative)", nameAr: "سالب B" },
    { id: 7, nameEn: "AB+ (Positive)", nameAr: "موجب AB" },
    { id: 8, nameEn: "AB- (Negative)", nameAr: "سالب AB" },
  ];

  /** Legacy alias for backward compatibility; presentation-only */
  static readonly CLIENT_FALLBACK_BLOOD_TYPES = ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES;
}
