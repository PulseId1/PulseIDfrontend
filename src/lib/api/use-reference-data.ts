"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ReferenceService } from "./reference-service";
import { StatesDTO, CitysDTO, BloodTypeDTO } from "./types";
import { DEMO_EGYPTIAN_STATES, DEMO_EGYPTIAN_CITIES } from "@/lib/demo/demo-data";

export interface UseReferenceDataOptions {
  mode?: "live" | "demo";
  countryId?: number | null;
}

export interface UseReferenceDataReturn {
  // States
  states: StatesDTO[];
  isLoadingStates: boolean;
  statesError: string | null;
  refetchStates: () => Promise<void>;

  // Selection
  selectedStateId: number | null;
  setSelectedStateId: (stateId: number | null) => void;

  // Cities (dependent on state)
  cities: CitysDTO[];
  isLoadingCities: boolean;
  citiesError: string | null;
  refetchCities: () => Promise<void>;

  selectedCityId: number | null;
  setSelectedCityId: (cityId: number | null) => void;

  // Blood Types
  bloodTypes: BloodTypeDTO[];
  isLoadingBloodTypes: boolean;
  bloodTypesError: string | null;
  refetchBloodTypes: () => Promise<void>;
}

export function useReferenceData(
  options: UseReferenceDataOptions = {}
): UseReferenceDataReturn {
  const mode = options.mode ?? "live";
  const countryId = options.countryId ?? null;

  const [states, setStates] = useState<StatesDTO[]>(() =>
    mode === "demo" ? DEMO_EGYPTIAN_STATES : []
  );
  const [isLoadingStates, setIsLoadingStates] = useState<boolean>(mode === "live");
  const [statesError, setStatesError] = useState<string | null>(null);

  const [selectedStateId, setSelectedStateIdState] = useState<number | null>(null);

  const [cities, setCities] = useState<CitysDTO[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState<boolean>(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  const [selectedCityId, setSelectedCityId] = useState<number | null>(null);

  const [bloodTypes, setBloodTypes] = useState<BloodTypeDTO[]>([]);
  const [isLoadingBloodTypes, setIsLoadingBloodTypes] = useState<boolean>(false);
  const [bloodTypesError, setBloodTypesError] = useState<string | null>(null);

  const selectedStateIdRef = useRef<number | null>(null);
  const statesAbortRef = useRef<AbortController | null>(null);
  const citiesAbortRef = useRef<AbortController | null>(null);
  const citiesRequestSeqRef = useRef<number>(0);
  const citiesCacheRef = useRef<Map<number, CitysDTO[]>>(new Map());

  // Fetch States from API (no demo fallback in live mode)
  const fetchStates = useCallback(async () => {
    statesAbortRef.current?.abort();

    if (mode === "demo") {
      setStates(DEMO_EGYPTIAN_STATES);
      setIsLoadingStates(false);
      setStatesError(null);
      return;
    }

    const controller = new AbortController();
    statesAbortRef.current = controller;
    setIsLoadingStates(true);
    setStatesError(null);

    try {
      const res = await ReferenceService.getStatesWithStatus({
        signal: controller.signal,
        allowDemoFallback: false,
        countryId: countryId ?? undefined,
      });
      if (!controller.signal.aborted) {
        setStates(res.items);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setStates([]);
      setStatesError(
        err instanceof Error ? err.message : "Failed to load states from backend."
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingStates(false);
      }
    }
  }, [mode, countryId]);

  // Fetch Cities for a specific stateId (no demo fallback in live mode)
  const fetchCitiesForState = useCallback(
    async (stateId: number | null, fetchOptions?: { force?: boolean }) => {
      citiesAbortRef.current?.abort();
      const seq = ++citiesRequestSeqRef.current;

      if (stateId === null) {
        setCities([]);
        setIsLoadingCities(false);
        setCitiesError(null);
        return;
      }

      if (mode === "demo") {
        setCities(DEMO_EGYPTIAN_CITIES.filter((c) => c.stateId === stateId));
        setIsLoadingCities(false);
        setCitiesError(null);
        return;
      }

      if (!fetchOptions?.force && citiesCacheRef.current.has(stateId)) {
        const cached = citiesCacheRef.current.get(stateId) || [];
        setCities(cached);
        setIsLoadingCities(false);
        setCitiesError(null);
        return;
      }

      const controller = new AbortController();
      citiesAbortRef.current = controller;
      setIsLoadingCities(true);
      setCitiesError(null);
      setCities([]);

      try {
        const res = await ReferenceService.getCitiesWithStatus(stateId, {
          signal: controller.signal,
          allowDemoFallback: false,
        });
        if (
          controller.signal.aborted ||
          seq !== citiesRequestSeqRef.current ||
          selectedStateIdRef.current !== stateId
        ) {
          return;
        }
        citiesCacheRef.current.set(stateId, res.items);
        setCities(res.items);
      } catch (err) {
        if (controller.signal.aborted || seq !== citiesRequestSeqRef.current) {
          return;
        }
        setCities([]);
        setCitiesError(
          err instanceof Error ? err.message : "Failed to load cities for this state."
        );
      } finally {
        if (!controller.signal.aborted && seq === citiesRequestSeqRef.current) {
          setIsLoadingCities(false);
        }
      }
    },
    [mode]
  );

  // Fetch Blood Types from API via ReferenceService.getBloodTypesWithStatus
  const fetchBloodTypes = useCallback(async () => {
    setIsLoadingBloodTypes(true);
    setBloodTypesError(null);
    try {
      const res = await ReferenceService.getBloodTypesWithStatus({
        allowDemoFallback: mode === "demo",
      });
      setBloodTypes(
        res.items && res.items.length > 0
          ? res.items
          : mode === "demo"
          ? ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES
          : []
      );
      if (mode === "live" && res.error) {
        setBloodTypesError(res.error);
      }
    } catch (err) {
      setBloodTypes(mode === "demo" ? ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES : []);
      if (mode === "live") {
        setBloodTypesError(
          err instanceof Error ? err.message : "Failed to load blood types from backend."
        );
      }
    } finally {
      setIsLoadingBloodTypes(false);
    }
  }, [mode]);

  const [prevMode, setPrevMode] = useState<"live" | "demo">(mode);
  const [prevCountryId, setPrevCountryId] = useState<number | null>(countryId);
  if (prevMode !== mode || (mode === "live" && prevCountryId !== countryId)) {
    setPrevMode(mode);
    setPrevCountryId(countryId);
    setSelectedStateIdState(null);
    setSelectedCityId(null);
    setCities([]);
    setCitiesError(null);
    setStatesError(null);
    setStates(mode === "demo" ? DEMO_EGYPTIAN_STATES : []);
    setIsLoadingStates(mode === "live");
    setIsLoadingCities(false);
  }

  // Reset refs/caches on mode or country change & load states asynchronously without synchronous setState in effect
  useEffect(() => {
    citiesCacheRef.current.clear();
    selectedStateIdRef.current = null;
    statesAbortRef.current?.abort();
    citiesAbortRef.current?.abort();

    if (mode === "demo") {
      return;
    }

    const controller = new AbortController();
    statesAbortRef.current = controller;

    ReferenceService.getStatesWithStatus({
      signal: controller.signal,
      allowDemoFallback: false,
      countryId: countryId ?? undefined,
    })
      .then((res) => {
        if (!controller.signal.aborted) {
          setStates(res.items);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setStates([]);
          setStatesError(
            err instanceof Error ? err.message : "Failed to load states from backend."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingStates(false);
        }
      });

    return () => {
      statesAbortRef.current?.abort();
      citiesAbortRef.current?.abort();
    };
  }, [mode, countryId]);

  // Dependent state change handler: clears selected city immediately, prevents duplicate fetches, cancels stale requests
  const setSelectedStateId = useCallback(
    (stateId: number | null) => {
      if (stateId === selectedStateIdRef.current && !citiesError) {
        return;
      }

      selectedStateIdRef.current = stateId;
      setSelectedStateIdState(stateId);
      // Never retain a city belonging to a previous state
      setSelectedCityId(null);
      setCitiesError(null);

      void fetchCitiesForState(stateId);
    },
    [fetchCitiesForState, citiesError]
  );

  const refetchCities = useCallback(async () => {
    await fetchCitiesForState(selectedStateIdRef.current, { force: true });
  }, [fetchCitiesForState]);

  return {
    states,
    isLoadingStates,
    statesError,
    refetchStates: fetchStates,

    selectedStateId,
    setSelectedStateId,

    cities,
    isLoadingCities,
    citiesError,
    refetchCities,

    selectedCityId,
    setSelectedCityId,

    bloodTypes,
    isLoadingBloodTypes,
    bloodTypesError,
    refetchBloodTypes: fetchBloodTypes,
  };
}
