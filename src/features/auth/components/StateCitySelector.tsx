"use client";

import React, { useEffect } from "react";
import { useReferenceData } from "@/lib/api/use-reference-data";
import { Loader2, RefreshCw } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { getLocalizedName } from "@/lib/i18n/formatters";

export interface StateCityLookupMeta {
  stateId: number | null;
  isLoadingStates: boolean;
  statesError: string | null;
  isLoadingCities: boolean;
  citiesError: string | null;
  availableCityIds: number[];
}

interface StateCitySelectorProps {
  mode?: "live" | "demo";
  variant?: "default" | "figma";
  onStateChange: (stateId: number | null, stateName: string) => void;
  onCityChange: (cityId: number | null, cityName: string) => void;
  onLookupStateChange?: (meta: StateCityLookupMeta) => void;
  selectedCountryId?: number | null;
  selectedStateId?: number | null;
  selectedCityId?: number | null;
  errors?: {
    state?: string;
    city?: string;
  };
}

export function StateCitySelector({
  mode = "live",
  variant = "default",
  onStateChange,
  onCityChange,
  onLookupStateChange,
  selectedCountryId = null,
  selectedStateId: propStateId,
  selectedCityId: propCityId,
  errors,
}: StateCitySelectorProps) {
  const { language, dict } = useLanguage();
  const labels = dict.auth.stateCity;
  const {
    states,
    isLoadingStates,
    statesError,
    refetchStates,
    selectedStateId,
    setSelectedStateId,
    cities,
    isLoadingCities,
    citiesError,
    refetchCities,
    selectedCityId,
    setSelectedCityId,
  } = useReferenceData({ mode, countryId: selectedCountryId });

  const activeStateId = propStateId !== undefined ? propStateId : selectedStateId;
  const activeCityId = propCityId !== undefined ? propCityId : selectedCityId;

  useEffect(() => {
    if (propStateId !== undefined && propStateId !== selectedStateId) {
      setSelectedStateId(propStateId);
    }
  }, [propStateId, selectedStateId, setSelectedStateId]);

  useEffect(() => {
    if (onLookupStateChange) {
      onLookupStateChange({
        stateId: activeStateId,
        isLoadingStates,
        statesError,
        isLoadingCities,
        citiesError,
        availableCityIds: cities.map((c) => c.id),
      });
    }
  }, [
    onLookupStateChange,
    activeStateId,
    isLoadingStates,
    statesError,
    isLoadingCities,
    citiesError,
    cities,
  ]);

  // Clear parent form selections when switching between live/demo or changing country
  const prevModeRef = React.useRef(mode);
  const prevCountryRef = React.useRef(selectedCountryId);
  const onStateChangeRef = React.useRef(onStateChange);
  const onCityChangeRef = React.useRef(onCityChange);

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
    onCityChangeRef.current = onCityChange;
  }, [onStateChange, onCityChange]);

  useEffect(() => {
    const modeChanged = prevModeRef.current !== mode;
    const countryChanged = mode === "live" && prevCountryRef.current !== selectedCountryId;
    if (modeChanged || countryChanged) {
      prevModeRef.current = mode;
      prevCountryRef.current = selectedCountryId;
      onStateChangeRef.current(null, "");
      onCityChangeRef.current(null, "");
    }
  }, [mode, selectedCountryId]);

  const handleStateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      setSelectedStateId(null);
      onStateChange(null, "");
      onCityChange(null, "");
      return;
    }

    const stateId = parseInt(val, 10);
    if (Number.isNaN(stateId)) {
      setSelectedStateId(null);
      onStateChange(null, "");
      onCityChange(null, "");
      return;
    }

    const matchedState = states.find((s) => s.id === stateId);
    setSelectedStateId(stateId);
    onStateChange(stateId, matchedState?.nameEn || matchedState?.nameAr || "");
    // Always clear previous city selection when state changes
    onCityChange(null, "");
  };

  const handleCitySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      setSelectedCityId(null);
      onCityChange(null, "");
      return;
    }

    const cityId = parseInt(val, 10);
    const matchedCity = cities.find(
      (c) =>
        c.id === cityId &&
        (c.stateId === undefined || c.stateId === null || c.stateId === activeStateId)
    );

    if (!matchedCity) {
      setSelectedCityId(null);
      onCityChange(null, "");
      return;
    }

    setSelectedCityId(cityId);
    onCityChange(cityId, matchedCity.nameEn || matchedCity.nameAr || "");
  };

  const isCitySelectDisabled =
    activeStateId === null ||
    activeStateId === undefined ||
    isLoadingCities ||
    Boolean(citiesError) ||
    cities.length === 0;

  const isFigma = variant === "figma";
  const selectBaseClass = isFigma
    ? "w-full h-[56px] ps-4 pe-10 bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] rounded-[8px] text-[15px] text-[#040A17] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
    : "w-full h-[46px] ps-3.5 pe-10 bg-white dark:bg-[#2b2b2b] border rounded-xl text-[14px] text-slate-800 dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] dark:focus:border-[#34d8e1] focus:ring-1 focus:ring-[#078BDE] transition-colors appearance-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

  return (
    <div className={isFigma ? "grid grid-cols-1 sm:grid-cols-2 gap-[16px] w-full" : "grid grid-cols-1 sm:grid-cols-2 gap-4 w-full"}>
      {/* State / Governorate Field */}
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex items-center justify-between">
          <label
            htmlFor="registration-state"
            className={isFigma ? "text-[14px] font-medium text-[#41474F] dark:text-[#bacfd7] block" : "text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block"}
          >
            {isFigma ? dict.auth.clinicianWizard.state : labels.state}
          </label>
          {isLoadingStates ? (
            <span className="text-[11px] text-[#078BDE] dark:text-[#34d8e1] flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              {labels.loading}
            </span>
          ) : statesError ? (
            <button
              type="button"
              onClick={() => void refetchStates()}
              className="text-[11px] text-[#078BDE] dark:text-[#7cc1f3] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              {labels.retry}
            </button>
          ) : null}
        </div>

        <div className="relative">
          <select
            id="registration-state"
            value={activeStateId !== null && activeStateId !== undefined ? activeStateId : ""}
            onChange={handleStateSelect}
            disabled={isLoadingStates || Boolean(statesError) || states.length === 0}
            className={`${selectBaseClass} ${
              errors?.state || statesError
                ? "border-red-500 dark:border-rose-500"
                : isFigma
                ? "border-[#d0deff] dark:border-[#292b2f]"
                : "border-[#E1E6ED] dark:border-[#292b2f]"
            }`}
          >
            <option value="">
              {isLoadingStates
                ? labels.loadingStates
                : statesError
                ? labels.failedStates
                : states.length === 0
                ? labels.noStates
                : isFigma
                ? dict.auth.clinicianWizard.state
                : labels.selectState}
            </option>
            {states.map((st) => (
              <option key={st.id} value={st.id}>
                {getLocalizedName(st, language, `State ${st.id}`)}
              </option>
            ))}
          </select>
          <div className="absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-[#8b8b8b] text-xs">
            ▼
          </div>
        </div>

        {statesError && (
          <p
            className="text-[11px] text-red-600 dark:text-rose-400"
            title={labels.failedStates}
          >
            {labels.failedStates}
          </p>
        )}
        {!statesError && errors?.state && (
          <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.state}</p>
        )}
      </div>

      {/* City / District Field */}
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex items-center justify-between">
          <label
            htmlFor="registration-city"
            className={isFigma ? "text-[14px] font-medium text-[#41474F] dark:text-[#bacfd7] block" : "text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block"}
          >
            {isFigma ? dict.auth.clinicianWizard.city : labels.city}
          </label>
          {isLoadingCities ? (
            <span className="text-[11px] text-[#078BDE] dark:text-[#34d8e1] flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              {labels.loading}
            </span>
          ) : citiesError && activeStateId !== null && activeStateId !== undefined ? (
            <button
              type="button"
              onClick={() => void refetchCities()}
              className="text-[11px] text-[#078BDE] dark:text-[#7cc1f3] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              {labels.retry}
            </button>
          ) : null}
        </div>

        <div className="relative">
          <select
            id="registration-city"
            value={activeCityId !== null && activeCityId !== undefined ? activeCityId : ""}
            onChange={handleCitySelect}
            disabled={isCitySelectDisabled}
            className={`${selectBaseClass} ${
              errors?.city || citiesError
                ? "border-red-500 dark:border-rose-500"
                : isFigma
                ? "border-[#d0deff] dark:border-[#292b2f]"
                : "border-[#E1E6ED] dark:border-[#292b2f]"
            }`}
          >
            <option value="">
              {activeStateId === null || activeStateId === undefined
                ? labels.selectStateFirst
                : isLoadingCities
                ? labels.loadingCities
                : citiesError
                ? labels.failedCities
                : cities.length === 0
                ? labels.noCities
                : isFigma
                ? dict.auth.clinicianWizard.city
                : labels.selectCity}
            </option>
            {cities.map((ct) => (
              <option key={ct.id} value={ct.id}>
                {getLocalizedName(ct, language, `City ${ct.id}`)}
              </option>
            ))}
          </select>
          <div className="absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-[#8b8b8b] text-xs">
            ▼
          </div>
        </div>

        {citiesError && (
          <p
            className="text-[11px] text-red-600 dark:text-rose-400"
            title={labels.failedCities}
          >
            {labels.failedCities}
          </p>
        )}
        {!citiesError && errors?.city && (
          <p className="text-[11px] text-red-600 dark:text-rose-400">{errors.city}</p>
        )}
      </div>
    </div>
  );
}
