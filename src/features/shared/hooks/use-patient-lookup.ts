"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PatientService } from "@/lib/api";
import type { UserAddUpdateDTO } from "@/lib/api/types";

export interface PatientLookupResult {
  id: string;
  name: string;
  ageText: string;
  sexText: string;
  location: string;
  statusLabel: string;
  avatarUrl?: string;
}

function computeAgeLabel(dob?: string | null, isAr = false): string {
  if (!dob) return "—";
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return "—";
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
  if (age <= 0 || age >= 130) return "—";
  return isAr ? `${age} سنة` : `${age} Yrs`;
}

function mapPatientDtoToResult(
  p: UserAddUpdateDTO,
  isAr: boolean
): PatientLookupResult {
  return {
    id: p.id || "",
    name: p.nameEn || p.nameAr || p.id || (isAr ? "مريض" : "Patient"),
    ageText: computeAgeLabel(p.birthDate, isAr),
    sexText:
      p.genderTypeId === 2
        ? isAr
          ? "أنثى"
          : "Female"
        : p.genderTypeId === 1
        ? isAr
          ? "ذكر"
          : "Male"
        : "—",
    location: p.cityNameEn || p.statesNameEn || p.address || "—",
    statusLabel: isAr ? "هوية موثقة" : "Verified identity",
    avatarUrl: p.profileImageUrl || undefined,
  };
}

interface UsePatientLookupOptions {
  isDemo: boolean;
  isAr: boolean;
  demoPatients: PatientLookupResult[];
  initialQuery?: string;
  debounceMs?: number;
  minChars?: number;
}

/**
 * Reusable debounced patient auto-search hook (no Enter required).
 * Guards against out-of-order responses with a monotonic sequence counter.
 */
export function usePatientLookup({
  isDemo,
  isAr,
  demoPatients,
  initialQuery = "",
  debounceMs = 300,
  minChars = 2,
}: UsePatientLookupOptions) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<PatientLookupResult[]>(() =>
    isDemo ? demoPatients : []
  );
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(Boolean(initialQuery.trim()));
  const seqRef = useRef(0);

  const executeSearch = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      const mySeq = ++seqRef.current;
      setError(null);

      if (!q) {
        setIsSearching(false);
        setHasSearched(false);
        setResults(isDemo ? demoPatients : []);
        return;
      }

      if (isDemo) {
        const lowered = q.toLowerCase();
        setResults(
          demoPatients.filter(
            (p) =>
              p.name.toLowerCase().includes(lowered) ||
              p.id.toLowerCase().includes(lowered)
          )
        );
        setIsSearching(false);
        setHasSearched(true);
        return;
      }

      setIsSearching(true);
      try {
        const list = await PatientService.searchPatients(q, 1, 15);
        if (seqRef.current !== mySeq) return;
        const mapped = list
          .map((item) => mapPatientDtoToResult(item, isAr))
          .filter((item) => Boolean(item.id));
        setResults(mapped);
        setHasSearched(true);
      } catch (err) {
        if (seqRef.current !== mySeq) return;
        setResults([]);
        setHasSearched(true);
        setError(
          err instanceof Error
            ? err.message
            : isAr
            ? "تعذر البحث عن المرضى."
            : "Failed to search patients."
        );
      } finally {
        if (seqRef.current === mySeq) {
          setIsSearching(false);
        }
      }
    },
    [demoPatients, isAr, isDemo]
  );

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      const id = setTimeout(() => {
        setResults(isDemo ? demoPatients : []);
        setError(null);
        setIsSearching(false);
        setHasSearched(false);
      }, 0);
      return () => clearTimeout(id);
    }

    if (trimmed.length < minChars) {
      return;
    }

    const timer = setTimeout(() => {
      void executeSearch(trimmed);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs, minChars, executeSearch, isDemo, demoPatients]);

  return {
    query,
    setQuery,
    results,
    isSearching,
    error,
    setError,
    hasSearched,
    executeSearch,
  };
}
