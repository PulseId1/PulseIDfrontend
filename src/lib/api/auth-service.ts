/**
 * PulseID Authentication Service
 *
 * Implements real backend communication for Login and Registration via the centralized ApiClient.
 *
 * Ground Rules:
 * - Single centralized login endpoint: POST /api/v1/Users/Login for ALL user roles (requires loginType: 1|2|3).
 * - Role is derived from backend response (typeId 1 = patient, 2 = doctor, 3 = pharmacist).
 * - Registration endpoint: POST /api/v1/Registration/Registration (multipart/form-data for all roles; legacy /Patient/Create removed in v2).
 * - NO mock token generation or fake fallbacks.
 */

import { apiClient, ApiError } from "./client";
import { UserAddUpdateDTO, LoginParameterDTO } from "./types";
import { DoctorService, DoctorRegisterPayload } from "./doctor-service";
import { PharmacistService, PharmacistRegisterPayload } from "./pharmacist-service";

export type RoleType = "patient" | "doctor" | "pharmacist";

export interface LoginCredentials extends LoginParameterDTO {
  role?: RoleType;
}

export interface RegisterFormPayload {
  fullName: string;
  email: string;
  password: string;
  nationalId: string;
  phone: string;
  birthDate?: string;
  gender: "male" | "female";
  bloodTypeId?: number;
  country: string;
  countryId?: number;
  state: string;
  city: string;
  address?: string;
  stateId?: number;
  cityId?: number;
  role: RoleType;
  license?: string;
  licenseFile?: File | Blob;
  professionalIdFile?: File | Blob;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: UserAddUpdateDTO;
  role?: RoleType;
  error?: string;
  validationErrors?: Record<string, string[]>;
}

/**
 * Maps numeric backend typeId to strongly-typed frontend role.
 * 1 = Patient, 2 = Doctor, 3 = Pharmacist.
 */
export function mapTypeIdToRole(typeId?: number | null): RoleType | undefined {
  if (typeId === 1) return "patient";
  if (typeId === 2) return "doctor";
  if (typeId === 3) return "pharmacist";
  return undefined;
}

/**
 * Maps frontend role string to numeric backend typeId.
 */
export function mapRoleToTypeId(role?: RoleType): number {
  if (role === "doctor") return 2;
  if (role === "pharmacist") return 3;
  return 1; // Default to Patient
}

export const AuthService = {
  /**
   * Centralized Backend Login
   * Endpoint: POST /api/v1/Users/Login
   *
   * All user types (Patient, Doctor, Pharmacist) authenticate through this single endpoint.
   * Extracts token, user identity, and backend role (typeId).
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const loginType =
        credentials.loginType ?? mapRoleToTypeId(credentials.role);
      const response = await apiClient.post<Record<string, unknown>>(
        "/api/v1/Users/Login",
        {
          loginType,
          userName: credentials.userName,
          password: credentials.password,
        },
        { skipAuth: true }
      );

      // Extract token from response (could be string, data.token, or data.result.token)
      const data = response.data;
      let token: string | undefined = undefined;

      if (typeof data === "string") {
        token = data;
      } else if (data && typeof data === "object") {
        const tokenCandidate =
          (data.token as string) ||
          ((data.result as Record<string, unknown>)?.token as string);
        if (tokenCandidate) {
          token = tokenCandidate;
        }
      }

      if (!token) {
        return {
          success: false,
          error: "Backend responded successfully but returned no authentication token.",
        };
      }

      // Extract role & user identity directly from data envelope (backend returns user fields on data, not data.user)
      const dataObj = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : {};
      const resultObj = typeof dataObj.result === "object" && dataObj.result !== null ? (dataObj.result as Record<string, unknown>) : {};
      const userObj = typeof dataObj.user === "object" && dataObj.user !== null ? (dataObj.user as Record<string, unknown>) : {};

      const candidateTypeId =
        (dataObj.typeId as number | undefined) ??
        (userObj.typeId as number | undefined) ??
        (resultObj.typeId as number | undefined) ??
        loginType;

      const resolvedId =
        (userObj.id as string | undefined) ||
        (dataObj.userId as string | undefined) ||
        (dataObj.id as string | undefined) ||
        (resultObj.userId as string | undefined) ||
        (resultObj.id as string | undefined);

      const resolvedUser: UserAddUpdateDTO | undefined =
        Object.keys(userObj).length > 0
          ? (userObj as unknown as UserAddUpdateDTO)
          : resolvedId || dataObj.nameEn || dataObj.email || dataObj.userName
          ? {
              id: resolvedId,
              userId: (dataObj.userId as string | undefined) ?? resolvedId,
              nameEn: (dataObj.nameEn as string | undefined) ?? null,
              nameAr: (dataObj.nameAr as string | undefined) ?? null,
              email: (dataObj.email as string | undefined) ?? null,
              phone: (dataObj.phone as string | undefined) ?? null,
              userName: (dataObj.userName as string | undefined) ?? credentials.userName,
              typeId: candidateTypeId,
            }
          : undefined;

      const backendRole = mapTypeIdToRole(candidateTypeId);

      return {
        success: true,
        token,
        user: resolvedUser,
        role: backendRole,
      };
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        return {
          success: false,
          error: err.message,
          validationErrors: err.validationErrors,
        };
      }

      return {
        success: false,
        error: err instanceof Error ? err.message : "An unexpected login error occurred.",
      };
    }
  },

  /**
   * Real Backend Patient Registration
   * Endpoint: POST /api/v1/Registration/Registration (multipart/form-data, TypeId: 1)
   * Note: Legacy POST /api/v1/Patient/Create was removed (404) in Swagger v2.
   */
  async registerPatient(formData: Omit<RegisterFormPayload, "role">): Promise<AuthResponse> {
    const fd = new FormData();
    const dob = formData.birthDate
      ? formData.birthDate.includes("T")
        ? formData.birthDate
        : `${formData.birthDate}T00:00:00.000Z`
      : "1995-01-01T00:00:00.000Z";

    fd.append("NameEn", formData.fullName);
    fd.append("NameAr", formData.fullName);
    fd.append("BirthDate", dob);
    fd.append("GenderTypeId", String(formData.gender === "male" ? 1 : 2));
    fd.append("TypeId", "1"); // Patient
    fd.append("Email", formData.email);
    fd.append("NationalId", formData.nationalId);
    fd.append("Address", formData.address || `${formData.city}, ${formData.state}, ${formData.country}`);
    fd.append("Phone", formData.phone);
    // Align UserName with phone for loginType=1 compatibility
    fd.append("UserName", formData.phone || formData.email);
    fd.append("Password", formData.password);

    if (typeof formData.bloodTypeId === "number" && formData.bloodTypeId > 0) {
      fd.append("BloodTypeId", String(formData.bloodTypeId));
    }
    if (typeof formData.countryId === "number" && formData.countryId > 0) {
      fd.append("CountryId", String(formData.countryId));
    }
    if (typeof formData.stateId === "number" && formData.stateId > 0) {
      fd.append("StateId", String(formData.stateId));
    }
    if (typeof formData.cityId === "number" && formData.cityId > 0) {
      fd.append("CityId", String(formData.cityId));
    }

    try {
      const response = await apiClient.post<UserAddUpdateDTO & { token?: string }>(
        "/api/v1/Registration/Registration",
        fd,
        { skipAuth: true, timeoutMs: 25000 }
      );

      const data = response.data;
      // Registration must remain strictly unauthenticated; never expose or persist tokens here.
      return {
        success: true,
        token: undefined,
        user: typeof data === "object" && data !== null ? data : undefined,
        role: "patient",
      };
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        return {
          success: false,
          error: err.message,
          validationErrors: err.validationErrors,
        };
      }

      return {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "An unexpected error occurred during patient registration.",
      };
    }
  },

  /**
   * Real Backend Doctor Registration
   * Endpoint: POST /api/v1/Doctor/Create (multipart/form-data)
   */
  async registerDoctor(formData: DoctorRegisterPayload | FormData): Promise<AuthResponse> {
    const res = await DoctorService.registerDoctor(formData);
    if (res.success) {
      return {
        success: true,
        role: "doctor",
      };
    }
    return {
      success: false,
      error: res.error,
      validationErrors: res.validationErrors,
    };
  },

  /**
   * Real Backend Pharmacist Registration
   * Endpoint: POST /api/v1/Doctor/Create (multipart/form-data with TypeId: 3)
   */
  async registerPharmacist(formData: PharmacistRegisterPayload | FormData): Promise<AuthResponse> {
    const res = await PharmacistService.registerPharmacist(formData);
    if (res.success) {
      return {
        success: true,
        role: "pharmacist",
      };
    }
    return {
      success: false,
      error: res.error,
      validationErrors: res.validationErrors,
    };
  },

  /**
   * Universal Registration Dispatcher
   * Routes all roles through POST /api/v1/Registration/Registration (multipart/form-data):
   * - Patient (TypeId: 1)
   * - Doctor (TypeId: 2)
   * - Pharmacist (TypeId: 3)
   */
  async register(formData: RegisterFormPayload): Promise<AuthResponse> {
    if (formData.role === "patient") {
      return this.registerPatient(formData);
    }

    if (formData.role === "doctor") {
      return this.registerDoctor({
        nameEn: formData.fullName,
        nameAr: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        nationalId: formData.nationalId,
        genderTypeId: formData.gender === "male" ? 1 : 2,
        address: formData.address || `${formData.city}, ${formData.state}, ${formData.country}`,
        license: formData.license || "LIC-DOC-PENDING",
        stateId: formData.stateId,
        cityId: formData.cityId,
        medicalLicenseFile: formData.licenseFile,
        professionalIdFile: formData.professionalIdFile,
      });
    }

    if (formData.role === "pharmacist") {
      return this.registerPharmacist({
        nameEn: formData.fullName,
        nameAr: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        nationalId: formData.nationalId,
        genderTypeId: formData.gender === "male" ? 1 : 2,
        address: formData.address || `${formData.city}, ${formData.state}, ${formData.country}`,
        license: formData.license || "LIC-PHM-PENDING",
        stateId: formData.stateId,
        cityId: formData.cityId,
        pharmacyLicenseFile: formData.licenseFile,
        professionalIdFile: formData.professionalIdFile,
      });
    }

    return {
      success: false,
      error: `Unsupported role: ${String(formData.role)}`,
    };
  },
};
