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
import {
  UserAddUpdateDTO,
  LoginParameterDTO,
  SignInParameterDTO,
  ForgotPasswordDTO,
  ResetPasswordDTO,
  ChangePasswordDTO,
  TokenPair,
} from "./types";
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
  gender?: "male" | "female";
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
  specialization?: string;
  clinicHospital?: string;
  profileImageFile?: File | Blob;
  licenseFile?: File | Blob;
  professionalIdFile?: File | Blob;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  refreshToken?: string;
  userId?: string;
  requiresOtp?: boolean;
  isProfileCompleted?: boolean;
  verificationStatusId?: number;
  profileImageUrl?: string | null;
  user?: UserAddUpdateDTO;
  role?: RoleType;
  message?: string;
  error?: string;
  statusCode?: number;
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

function parseUserSessionData(
  data: unknown,
  fallbackTypeId?: number,
  fallbackUserName?: string
): {
  token?: string;
  refreshToken?: string;
  userId?: string;
  isProfileCompleted?: boolean;
  verificationStatusId?: number;
  profileImageUrl?: string | null;
  user?: UserAddUpdateDTO;
  role?: RoleType;
} {
  let token: string | undefined;

  if (typeof data === "string") {
    if (data.split(".").length === 3) {
      token = data;
    }
    return { token, userId: token ? undefined : data };
  }

  if (!data || typeof data !== "object") {
    return {};
  }

  const dataObj = data as Record<string, unknown>;
  const resultObj =
    typeof dataObj.result === "object" && dataObj.result !== null
      ? (dataObj.result as Record<string, unknown>)
      : {};
  const userObj =
    typeof dataObj.user === "object" && dataObj.user !== null
      ? (dataObj.user as Record<string, unknown>)
      : {};

  const tokenCandidate =
    (dataObj.token as string | undefined) ||
    (dataObj.accessToken as string | undefined) ||
    (resultObj.token as string | undefined) ||
    (resultObj.accessToken as string | undefined) ||
    (userObj.token as string | undefined);
  if (tokenCandidate) {
    token = tokenCandidate;
  }

  const refreshToken =
    (dataObj.refreshToken as string | undefined) ||
    (resultObj.refreshToken as string | undefined) ||
    undefined;

  const candidateTypeId =
    (dataObj.typeId as number | undefined) ??
    (userObj.typeId as number | undefined) ??
    (resultObj.typeId as number | undefined) ??
    fallbackTypeId;

  const resolvedId =
    (userObj.id as string | undefined) ||
    (dataObj.userId as string | undefined) ||
    (dataObj.id as string | undefined) ||
    (resultObj.userId as string | undefined) ||
    (resultObj.id as string | undefined);

  const isProfileCompleted =
    typeof dataObj.isProfileCompleted === "boolean"
      ? dataObj.isProfileCompleted
      : typeof userObj.isProfileCompleted === "boolean"
      ? userObj.isProfileCompleted
      : undefined;

  const verificationStatusId =
    typeof dataObj.verificationStatusId === "number"
      ? dataObj.verificationStatusId
      : typeof userObj.verificationStatusId === "number"
      ? userObj.verificationStatusId
      : undefined;

  const profileImageUrl =
    (dataObj.profileImageUrl as string | null | undefined) ??
    (userObj.profileImageUrl as string | null | undefined) ??
    null;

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
          profileImageName: (dataObj.profileImageName as string | undefined) ?? null,
          profileImageUrl,
          isProfileCompleted,
          verificationStatusId,
          userName: (dataObj.userName as string | undefined) ?? fallbackUserName,
          typeId: candidateTypeId,
        }
      : undefined;

  return {
    token,
    refreshToken,
    userId: resolvedId,
    isProfileCompleted,
    verificationStatusId,
    profileImageUrl,
    user: resolvedUser,
    role: mapTypeIdToRole(candidateTypeId),
  };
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
      const requestedRoleTypeId = credentials.role
        ? mapRoleToTypeId(credentials.role)
        : credentials.typeId ?? undefined;
      const loginType =
        credentials.loginType ?? (credentials.userName.includes("@") ? 2 : 1);
      const response = await apiClient.post<Record<string, unknown>>(
        "/api/v1/Users/Login",
        {
          loginType,
          ...(requestedRoleTypeId ? { typeId: requestedRoleTypeId } : {}),
          userName: credentials.userName,
          password: credentials.password,
        },
        { skipAuth: true }
      );

      // CRITICAL: Never pass loginType (2 = email) as fallbackTypeId (2 = Doctor).
      const parsed = parseUserSessionData(
        response.data,
        requestedRoleTypeId,
        credentials.userName
      );

      if (!parsed.token) {
        if (parsed.userId) {
          return {
            success: true,
            requiresOtp: true,
            userId: parsed.userId,
            user: parsed.user,
            role: parsed.role,
          };
        }
        return {
          success: false,
          error: "Backend responded successfully but returned no authentication token.",
        };
      }

      return {
        success: true,
        token: parsed.token,
        refreshToken: parsed.refreshToken,
        userId: parsed.userId,
        isProfileCompleted: parsed.isProfileCompleted,
        verificationStatusId: parsed.verificationStatusId,
        profileImageUrl: parsed.profileImageUrl,
        user: parsed.user,
        role: parsed.role,
      };
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        return {
          success: false,
          error: err.message,
          statusCode: err.statusCode,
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
   * Email OTP Verification / SignIn
   * Endpoint: POST /api/v1/Users/SignIn
   * Payload: { userId, otp }
   */
  async verifyOtp(payload: SignInParameterDTO): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<unknown>(
        "/api/v1/Users/SignIn",
        {
          userId: payload.userId,
          otp: payload.otp,
        },
        { skipAuth: true }
      );

      const parsed = parseUserSessionData(response.data);
      return {
        success: true,
        token: parsed.token,
        refreshToken: parsed.refreshToken,
        userId: parsed.userId ?? payload.userId,
        isProfileCompleted: parsed.isProfileCompleted,
        verificationStatusId: parsed.verificationStatusId,
        profileImageUrl: parsed.profileImageUrl,
        user: parsed.user,
        role: parsed.role,
      };
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        return {
          success: false,
          error: err.message,
          statusCode: err.statusCode,
          validationErrors: err.validationErrors,
        };
      }
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to verify OTP code.",
      };
    }
  },

  /**
   * Retrieves the current authenticated user's session profile.
   * Endpoint: GET /api/v1/Users/Me
   */
  async getMe(): Promise<AuthResponse> {
    try {
      const response = await apiClient.get<Record<string, unknown>>("/api/v1/Users/Me");
      const parsed = parseUserSessionData(response.data);
      return {
        success: true,
        token: parsed.token,
        userId: parsed.userId,
        isProfileCompleted: parsed.isProfileCompleted,
        verificationStatusId: parsed.verificationStatusId,
        profileImageUrl: parsed.profileImageUrl,
        user: parsed.user,
        role: parsed.role,
      };
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        return { success: false, error: err.message };
      }
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to load current user session.",
      };
    }
  },

  /**
   * Rotates access/refresh token pair.
   * Endpoint: POST /api/v1/Users/RefreshToken
   */
  async refreshToken(refreshToken: string): Promise<{ success: boolean; data?: TokenPair; error?: string }> {
    try {
      const response = await apiClient.post<TokenPair>(
        "/api/v1/Users/RefreshToken",
        { refreshToken },
        { skipAuth: true }
      );
      return { success: true, data: response.data };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to refresh token.",
      };
    }
  },

  /**
   * Revokes active refresh session(s) on backend.
   * Endpoint: POST /api/v1/Users/Logout
   */
  async logout(allDevices: boolean = false): Promise<boolean> {
    try {
      const response = await apiClient.post<unknown>("/api/v1/Users/Logout", { allDevices });
      return response.success;
    } catch {
      return false;
    }
  },

  /**
   * Initiates forgot-password OTP challenge.
   * Endpoint: POST /api/v1/Users/ForgotPassword
   */
  async forgotPassword(dto: ForgotPasswordDTO): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await apiClient.post<string>(
        "/api/v1/Users/ForgotPassword",
        dto,
        { skipAuth: true }
      );
      return { success: true, message: typeof response.data === "string" ? response.data : undefined };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to request password reset.",
      };
    }
  },

  /**
   * Completes password reset using OTP code.
   * Endpoint: POST /api/v1/Users/ResetPassword
   */
  async resetPassword(dto: ResetPasswordDTO): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await apiClient.post<string>(
        "/api/v1/Users/ResetPassword",
        dto,
        { skipAuth: true }
      );
      return { success: true, message: typeof response.data === "string" ? response.data : undefined };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to reset password.",
      };
    }
  },

  /**
   * Changes authenticated user's password and returns new token pair.
   * Endpoint: POST /api/v1/Users/ChangePassword
   */
  async changePassword(dto: ChangePasswordDTO): Promise<{ success: boolean; data?: TokenPair; error?: string }> {
    try {
      const response = await apiClient.post<TokenPair>("/api/v1/Users/ChangePassword", dto);
      return { success: true, data: response.data };
    } catch (err: unknown) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to change password.",
      };
    }
  },

  /**
   * Resend Email OTP
   * Endpoint: POST /api/v1/Users/ResendOTp?UserId={userId}
   */
  async resendOtp(userId: string): Promise<{ success: boolean; message?: string; error?: string; statusCode?: number }> {
    if (!userId || !userId.trim()) {
      return {
        success: false,
        error: "User ID is required to resend verification code.",
      };
    }
    try {
      const response = await apiClient.post<unknown>(
        `/api/v1/Users/ResendOTp?UserId=${encodeURIComponent(userId.trim())}`,
        undefined,
        { skipAuth: true }
      );
      return {
        success: response.success,
      };
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        return { success: false, error: err.message, statusCode: err.statusCode };
      }
      return {
        success: false,
        error: err instanceof Error ? err.message : "Failed to resend verification code.",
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
    if (formData.profileImageFile) {
      fd.append("ProfileImage", formData.profileImageFile);
    }

    try {
      const response = await apiClient.post<UserAddUpdateDTO & { token?: string; userId?: string }>(
        "/api/v1/Registration/Registration",
        fd,
        { skipAuth: true, timeoutMs: 25000 }
      );

      const parsed = parseUserSessionData(response.data, 1, formData.phone || formData.email);
      const dataObj = typeof response.data === "object" && response.data !== null ? response.data : undefined;
      const resolvedUserId = parsed.userId || dataObj?.userId || dataObj?.id || undefined;

      // Registration must remain strictly unauthenticated; never expose or persist tokens here.
      return {
        success: true,
        token: undefined,
        userId: resolvedUserId || undefined,
        requiresOtp: true,
        user: dataObj,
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
      const parsed = parseUserSessionData(res.data, 2);
      return {
        success: true,
        userId: parsed.userId,
        requiresOtp: true,
        user: parsed.user,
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
   * Endpoint: POST /api/v1/Registration/Registration (multipart/form-data with TypeId: 3)
   */
  async registerPharmacist(formData: PharmacistRegisterPayload | FormData): Promise<AuthResponse> {
    const res = await PharmacistService.registerPharmacist(formData);
    if (res.success) {
      const parsed = parseUserSessionData(res.data, 3);
      return {
        success: true,
        userId: parsed.userId,
        requiresOtp: true,
        user: parsed.user,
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
        birthDate: formData.birthDate,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        nationalId: formData.nationalId,
        genderTypeId:
          formData.gender === "male"
            ? 1
            : formData.gender === "female"
            ? 2
            : undefined,
        bloodTypeId: formData.bloodTypeId,
        countryId: formData.countryId,
        address: formData.address || [formData.city, formData.state, formData.country].filter(Boolean).join(", "),
        license: formData.license || "",
        stateId: formData.stateId,
        cityId: formData.cityId,
        specialization: formData.specialization,
        clinicHospital: formData.clinicHospital,
        profileImageFile: formData.profileImageFile,
        medicalLicenseFile: formData.licenseFile,
        professionalIdFile: formData.professionalIdFile,
      });
    }

    if (formData.role === "pharmacist") {
      return this.registerPharmacist({
        nameEn: formData.fullName,
        nameAr: formData.fullName,
        birthDate: formData.birthDate,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        nationalId: formData.nationalId,
        genderTypeId:
          formData.gender === "male"
            ? 1
            : formData.gender === "female"
            ? 2
            : undefined,
        bloodTypeId: formData.bloodTypeId,
        countryId: formData.countryId,
        address: formData.address || [formData.city, formData.state, formData.country].filter(Boolean).join(", "),
        license: formData.license || "",
        stateId: formData.stateId,
        cityId: formData.cityId,
        specialization: formData.specialization,
        clinicHospital: formData.clinicHospital,
        profileImageFile: formData.profileImageFile,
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
