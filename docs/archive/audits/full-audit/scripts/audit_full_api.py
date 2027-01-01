#!/usr/bin/env python3
"""
PulseID Comprehensive Live Swagger / API Integration Audit Script.
Safely executes read, auth, RBAC/IDOR, CORS, schema/validation, and isolated
synthetic-record CRUD tests across all 22 Swagger categories without leaking
real PII, passwords, or raw JWTs.
"""

import base64
import json
import os
import re
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timezone

BASE_URL = "https://pulseid-api-566271518532.europe-west1.run.app"
OUT_EVIDENCE = "docs/full-audit/09_TEST_EVIDENCE.json"

SSL_CTX = ssl.create_default_context()

SENSITIVE_KEYS = {
    "password",
    "token",
    "pwd",
    "secret",
    "authorization",
    "refreshtoken",
}

PII_KEYS = {
    "email",
    "phone",
    "phonenumber",
    "nationalid",
    "address",
    "username",
}


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def make_request(path_or_url, method="GET", headers=None, data=None, timeout=20):
    url = path_or_url if path_or_url.startswith("http") else f"{BASE_URL}{path_or_url}"
    req_headers = {"User-Agent": "PulseID-Full-Audit/2.0"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, context=SSL_CTX, timeout=timeout) as resp:
            elapsed = round((time.time() - t0) * 1000, 2)
            raw = resp.read().decode("utf-8", errors="replace")
            try:
                parsed = json.loads(raw)
            except Exception:
                parsed = None
            return {
                "status": resp.status,
                "reason": resp.reason,
                "headers": {k.lower(): v for k, v in resp.headers.items()},
                "body_text": raw,
                "body_json": parsed,
                "elapsed_ms": elapsed,
                "error": None,
            }
    except urllib.error.HTTPError as e:
        elapsed = round((time.time() - t0) * 1000, 2)
        raw = e.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = None
        return {
            "status": e.code,
            "reason": e.reason,
            "headers": {k.lower(): v for k, v in e.headers.items()},
            "body_text": raw,
            "body_json": parsed,
            "elapsed_ms": elapsed,
            "error": f"HTTPError {e.code}",
        }
    except Exception as e:
        elapsed = round((time.time() - t0) * 1000, 2)
        return {
            "status": 0,
            "reason": "ConnectionError",
            "headers": {},
            "body_text": "",
            "body_json": None,
            "elapsed_ms": elapsed,
            "error": str(e),
        }


def build_multipart(fields, files=None):
    files = files or {}
    boundary = f"----PulseAudit{uuid.uuid4().hex}"
    chunks = []
    for k, v in fields.items():
        if v is None:
            continue
        chunks.append(f"--{boundary}".encode("utf-8"))
        chunks.append(f'Content-Disposition: form-data; name="{k}"'.encode("utf-8"))
        chunks.append(b"")
        chunks.append(str(v).encode("utf-8"))
    for k, finfo in files.items():
        fname = finfo.get("filename", "audit_dummy.pdf")
        ctype = finfo.get("content_type", "application/pdf")
        content = finfo.get("content", b"%PDF-1.4 synthetic audit placeholder\n%%EOF")
        chunks.append(f"--{boundary}".encode("utf-8"))
        chunks.append(f'Content-Disposition: form-data; name="{k}"; filename="{fname}"'.encode("utf-8"))
        chunks.append(f"Content-Type: {ctype}".encode("utf-8"))
        chunks.append(b"")
        chunks.append(content if isinstance(content, bytes) else str(content).encode("utf-8"))
    chunks.append(f"--{boundary}--".encode("utf-8"))
    chunks.append(b"")
    return b"\r\n".join(chunks), f"multipart/form-data; boundary={boundary}"


def decode_jwt_safe(token):
    if not token or not isinstance(token, str):
        return None
    parts = token.strip().strip('"').split(".")
    if len(parts) != 3:
        return {"valid_format": False, "preview": token[:16] + "...[REDACTED]"}
    def b64j(s):
        s += "=" * (-len(s) % 4)
        return json.loads(base64.urlsafe_b64decode(s).decode("utf-8", errors="replace"))
    try:
        header = b64j(parts[0])
        claims = b64j(parts[1])
        return {
            "valid_format": True,
            "token_preview": f"{parts[0][:10]}...[JWT_REDACTED len={len(token)}]",
            "header": header,
            "claims": sanitize_value(claims, redact_pii=False),
        }
    except Exception as e:
        return {"valid_format": False, "error": str(e)}


def sanitize_value(obj, redact_pii=True, synthetic_marker="Audit"):
    if isinstance(obj, dict):
        out = {}
        # Detect if object belongs to a real pre-existing user vs our synthetic user
        is_synthetic = False
        if not redact_pii:
            is_synthetic = True
        else:
            joined = " ".join(str(v) for v in obj.values() if isinstance(v, (str, int)))
            if synthetic_marker in joined or "audit_" in joined.lower() or "pulseid-audit" in joined.lower():
                is_synthetic = True
        for k, v in obj.items():
            kl = k.lower()
            if kl in SENSITIVE_KEYS:
                out[k] = "[REDACTED]" if v is not None else None
            elif redact_pii and not is_synthetic and kl in PII_KEYS and isinstance(v, str):
                out[k] = f"[REDACTED_PII len={len(v)}]"
            else:
                out[k] = sanitize_value(v, redact_pii=redact_pii, synthetic_marker=synthetic_marker)
        return out
    if isinstance(obj, list):
        return [sanitize_value(x, redact_pii=redact_pii, synthetic_marker=synthetic_marker) for x in obj]
    if isinstance(obj, str) and len(obj) > 1200:
        return obj[:1200] + f"... [TRUNCATED len={len(obj)}]"
    return obj


def extract_items(body_json):
    if isinstance(body_json, list):
        return body_json
    if isinstance(body_json, dict):
        # Unwrap data envelope first if { code, data: { result: [...] } }
        inner = body_json.get("data")
        if isinstance(inner, dict):
            for key in ("result", "items", "data"):
                v = inner.get(key)
                if isinstance(v, list):
                    return v
            return [inner]
        if isinstance(inner, list):
            return inner
        for key in ("result", "items"):
            val = body_json.get(key)
            if isinstance(val, list):
                return val
            if isinstance(val, dict):
                return [val]
    return []


def summarize_response(res, synthetic_marker="Audit", mask_list_items=True):
    bj = res["body_json"]
    shape = {
        "status": res["status"],
        "elapsed_ms": res["elapsed_ms"],
        "error": res["error"],
    }
    if isinstance(bj, dict):
        shape["envelope_keys"] = list(bj.keys())
        shape["code"] = bj.get("code")
        shape["message"] = bj.get("message")
        data_val = bj.get("data")
        # Handle standard PulseID envelope: { code, data: { pageNumber, pageSize, totalCount, result: [...] } }
        if isinstance(data_val, dict) and isinstance(data_val.get("result"), list):
            res_list = data_val["result"]
            shape["page_info"] = {
                "pageNumber": data_val.get("pageNumber"),
                "pageSize": data_val.get("pageSize"),
                "totalCount": data_val.get("totalCount"),
            }
            shape["result_count"] = len(res_list)
            if res_list and isinstance(res_list[0], dict):
                shape["first_item_keys"] = list(res_list[0].keys())
                shape["has_plaintext_password_key"] = any(
                    isinstance(x, dict) and x.get("password") is not None for x in res_list
                )
                synth = [x for x in res_list if synthetic_marker in json.dumps(x, ensure_ascii=False)]
                if synth:
                    shape["synthetic_samples"] = sanitize_value(synth[:2], redact_pii=False)
                elif not mask_list_items:
                    shape["sample"] = sanitize_value(res_list[:3], redact_pii=True)
                else:
                    shape["first_item_key_types"] = {k: type(v).__name__ for k, v in res_list[0].items()}
        elif isinstance(bj.get("result"), list):
            res_list = bj["result"]
            shape["total_count"] = bj.get("totalCount")
            shape["result_count"] = len(res_list)
            if res_list and isinstance(res_list[0], dict):
                shape["first_item_keys"] = list(res_list[0].keys())
                shape["has_plaintext_password_key"] = any(
                    isinstance(x, dict) and x.get("password") is not None for x in res_list
                )
                synth = [x for x in res_list if synthetic_marker in json.dumps(x, ensure_ascii=False)]
                if synth:
                    shape["synthetic_samples"] = sanitize_value(synth[:2], redact_pii=False)
                elif not mask_list_items:
                    shape["sample"] = sanitize_value(res_list[:3], redact_pii=True)
        elif isinstance(data_val, dict):
            shape["data"] = sanitize_value(data_val, redact_pii=True, synthetic_marker=synthetic_marker)
        elif isinstance(data_val, list):
            shape["data_count"] = len(data_val)
            if data_val and isinstance(data_val[0], dict):
                shape["data_item_keys"] = list(data_val[0].keys())
                if not mask_list_items:
                    shape["data_sample"] = sanitize_value(data_val[:3], redact_pii=True)
        else:
            shape["body_sanitized"] = sanitize_value(bj, redact_pii=True)
    elif isinstance(bj, list):
        shape["list_count"] = len(bj)
        if bj and isinstance(bj[0], dict):
            shape["first_item_keys"] = list(bj[0].keys())
            if not mask_list_items:
                shape["sample"] = sanitize_value(bj[:3], redact_pii=True)
    else:
        txt = res["body_text"] or ""
        if txt.count(".") == 2 and txt.strip().strip('"').startswith("eyJ"):
            shape["jwt_analysis"] = decode_jwt_safe(txt)
        else:
            shape["body_preview"] = txt[:500]
    return shape


def json_post(path, payload, token=None, lang="en"):
    headers = {"Content-Type": "application/json", "lang": lang}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return make_request(path, method="POST", headers=headers, data=json.dumps(payload).encode("utf-8"))


def api_get(path, token=None, lang="en"):
    headers = {"lang": lang}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return make_request(path, method="GET", headers=headers)


def api_post_query(path, token=None, lang="en"):
    headers = {"lang": lang}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return make_request(path, method="POST", headers=headers, data=b"")


def run_audit():
    ts = int(time.time())
    synth_tag = f"Audit_{ts}"
    print(f"[{now_iso()}] Starting comprehensive live API audit (tag={synth_tag})...")

    evidence = {
        "meta": {
            "timestamp_utc": now_iso(),
            "base_url": BASE_URL,
            "swagger_url": f"{BASE_URL}/swagger/v1/swagger.json",
            "synthetic_run_tag": synth_tag,
            "note": "All passwords, secrets, Authorization headers, raw JWT strings, and pre-existing user PII have been redacted.",
        },
        "cors_tests": [],
        "reference_lookups": {},
        "registration_tests": {},
        "login_and_auth_tests": {},
        "unauthenticated_access_tests": {},
        "entity_crud_and_filtering_tests": {},
        "dashboard_and_overlap_tests": {},
        "rbac_cross_role_tests": {},
        "cleanup": [],
    }

    # ------------------------------------------------------------------
    # 1. CORS PREFLIGHT TESTS
    # ------------------------------------------------------------------
    cors_origins = [
        "https://pulseideg.com",
        "https://pulseidfrontend-566271518532.europe-west1.run.app",
        "http://localhost:3000",
        "https://untrusted-origin.example.com",
    ]
    cors_paths = [
        "/api/v1/Users/Login",
        "/api/v1/Registration/Registration",
        "/api/v1/Patient/GetAll",
        "/api/v1/Prescription/GetAll",
        "/api/v1/States/GetAll",
    ]
    for origin in cors_origins:
        for p in cors_paths:
            r = make_request(
                p,
                method="OPTIONS",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "POST" if "Login" in p or "Reg" in p else "GET",
                    "Access-Control-Request-Headers": "Content-Type, Authorization, lang",
                },
            )
            evidence["cors_tests"].append({
                "origin": origin,
                "path": p,
                "status": r["status"],
                "acao": r["headers"].get("access-control-allow-origin"),
                "acam": r["headers"].get("access-control-allow-methods"),
                "acah": r["headers"].get("access-control-allow-headers"),
                "acac": r["headers"].get("access-control-allow-credentials"),
            })

    # ------------------------------------------------------------------
    # 2. REFERENCE LOOKUPS & MISSING BLOODTYPE CHECK
    # ------------------------------------------------------------------
    ref_endpoints = {
        "Countries_GetAll": "/api/v1/Countries/GetAll?PageNumber=1&PageSize=20",
        "Countries_getById_1": "/api/v1/Countries/getById?id=1",
        "States_GetAll_en": "/api/v1/States/GetAll?PageNumber=1&PageSize=50",
        "States_GetAll_ar": "/api/v1/States/GetAll?PageNumber=1&PageSize=50",
        "States_FilterCountry1": "/api/v1/States/GetAll?Filter.CountryId=1",
        "States_getById_1": "/api/v1/States/getById?id=1",
        "Citys_GetAll": "/api/v1/Citys/GetAll?PageNumber=1&PageSize=50",
        "Citys_FilterState1": "/api/v1/Citys/GetAll?Filter.StateId=1",
        "Citys_getById_1": "/api/v1/Citys/getById?id=1",
        "RequestsStatusType_GetAll": "/api/v1/RequestsStatusType/GetAll",
        "RequestsStatusType_getById_1": "/api/v1/RequestsStatusType/getById?id=1",
        "BloodType_GetAll_FrontendBug": "/api/v1/BloodType/GetAll",
    }
    for name, ep in ref_endpoints.items():
        lang = "ar" if name.endswith("_ar") else "en"
        r = api_get(ep, lang=lang)
        evidence["reference_lookups"][name] = summarize_response(r, mask_list_items=False)

    # Pick valid country/state/city ids dynamically if available
    country_id = 1
    state_id = 1
    city_id = 1
    states_items = evidence["reference_lookups"]["States_GetAll_en"].get("sample") or []
    if states_items:
        state_id = states_items[0].get("id", 1)
    cities_items = evidence["reference_lookups"]["Citys_GetAll"].get("sample") or []
    if cities_items:
        city_id = cities_items[0].get("id", 1)

    # ------------------------------------------------------------------
    # 3. REGISTRATION TESTS (ALL ROLES + EDGE CASES)
    # ------------------------------------------------------------------
    # 3A: Registration/Registration with GenderTypeId & BloodTypeId

    b_fk, ct_fk = build_multipart({
        "NameAr": f"فحص {synth_tag}",
        "NameEn": f"AuditFK {synth_tag}",
        "BirthDate": "1992-05-14T00:00:00Z",
        "GenderTypeId": 1,
        "TypeId": 1,
        "Email": f"audit_fk_{ts}@example.com",
        "NationalId": f"292{str(ts)[-9:]}01",
        "Phone": f"010{str(ts)[-8:]}",
        "BloodTypeId": 1,
        "CountryId": country_id,
        "StateId": state_id,
        "CityId": city_id,
        "UserName": f"audit_fk_{ts}",
        "Password": "AuditPass@2026!",
    })
    res_fk = make_request("/api/v1/Registration/Registration", method="POST", headers={"Content-Type": ct_fk, "lang": "en"}, data=b_fk)
    evidence["registration_tests"]["Registration_with_Gender_Blood_FK"] = {
        "status": res_fk["status"],
        "body_preview": (res_fk["body_text"] or "")[:500],
    }

    # 3B: Registration/Registration empty payload validation check
    b_empty, ct_empty = build_multipart({})
    res_empty = make_request("/api/v1/Registration/Registration", method="POST", headers={"Content-Type": ct_empty, "lang": "en"}, data=b_empty)
    evidence["registration_tests"]["Registration_empty_payload"] = {
        "status": res_empty["status"],
        "body_preview": (res_empty["body_text"] or "")[:600],
    }

    # Clean up prior AllergyMenu stray item #13 if it still belongs to Audit_1795689734
    r_prev13 = api_get("/api/v1/AllergyMenu/getById?id=13")
    if isinstance(r_prev13["body_json"], dict) and isinstance(r_prev13["body_json"].get("data"), dict):
        if "Audit_1795689734" in str(r_prev13["body_json"]["data"].get("name", "")):
            api_post_query("/api/v1/AllergyMenu/delete?id=13")

    # 3B-2: Probe file upload crash on Doctor Registration specifically
    b_doc_files, ct_doc_files = build_multipart(
        {
            "NameAr": f"دكتور ملفات {ts}",
            "NameEn": f"Audit DocFiles {ts}",
            "BirthDate": "1985-04-12T00:00:00Z",
            "TypeId": 2,
            "Email": f"audit_docfiles_{ts}@example.com",
            "NationalId": f"285{str(ts)[-8:]}991",
            "Address": "Cairo, Egypt",
            "Phone": f"012{str(ts + 77)[-8:]}",
            "CountryId": country_id,
            "StateId": state_id,
            "CityId": city_id,
            "UserName": f"audit_docfiles_{ts}",
            "Password": "AuditPass@2026!",
        },
        files={
            "MedicalLicense": {"filename": "doctor_license.pdf", "content_type": "application/pdf"},
            "ProfessionalID": {"filename": "doctor_profid.pdf", "content_type": "application/pdf"},
        },
    )
    res_doc_files = make_request("/api/v1/Registration/Registration", method="POST", headers={"Content-Type": ct_doc_files, "lang": "en"}, data=b_doc_files)
    evidence["registration_tests"]["Registration_Doctor_WithBinaryFiles_Probe"] = {
        "status": res_doc_files["status"],
        "body_preview": (res_doc_files["body_text"] or "")[:500],
    }

    # 3C: Working Synthetic Accounts via /api/v1/Registration/Registration (omitting GenderTypeId/BloodTypeId AND binary files so all 3 roles succeed and issue JWTs)
    accounts = {
        "patient": {
            "typeId": 1,
            "nameEn": f"Audit Patient {ts}",
            "nameAr": f"مريض تجريبي {ts}",
            "email": f"audit_pat_{ts}@example.com",
            "phone": f"010{str(ts + 11)[-8:]}",
            "nationalId": f"295{str(ts)[-8:]}111",
            "userName": f"audit_pat_{ts}",
            "password": "AuditPass@2026!",
        },
        "doctor": {
            "typeId": 2,
            "nameEn": f"Audit Doctor {ts}",
            "nameAr": f"دكتور تجريبي {ts}",
            "email": f"audit_doc_{ts}@example.com",
            "phone": f"012{str(ts + 22)[-8:]}",
            "nationalId": f"285{str(ts)[-8:]}222",
            "userName": f"audit_doc_{ts}",
            "password": "AuditPass@2026!",
        },
        "pharmacist": {
            "typeId": 3,
            "nameEn": f"Audit Pharmacist {ts}",
            "nameAr": f"صيدلي تجريبي {ts}",
            "email": f"audit_phm_{ts}@example.com",
            "phone": f"011{str(ts + 33)[-8:]}",
            "nationalId": f"288{str(ts)[-8:]}333",
            "userName": f"audit_phm_{ts}",
            "password": "AuditPass@2026!",
        },
    }

    for role, acc in accounts.items():
        fields = {
            "NameAr": acc["nameAr"],
            "NameEn": acc["nameEn"],
            "BirthDate": "1990-01-15T00:00:00Z",
            "TypeId": acc["typeId"],
            "Email": acc["email"],
            "NationalId": acc["nationalId"],
            "Address": "Cairo Audit Street, Egypt",
            "Phone": acc["phone"],
            "CountryId": country_id,
            "StateId": state_id,
            "CityId": city_id,
            "UserName": acc["userName"],
            "Password": acc["password"],
        }
        b_reg, ct_reg = build_multipart(fields, files=None)
        res_reg = make_request("/api/v1/Registration/Registration", method="POST", headers={"Content-Type": ct_reg, "lang": "en"}, data=b_reg)
        reg_summary = summarize_response(res_reg, synthetic_marker=synth_tag, mask_list_items=False)
        evidence["registration_tests"][f"Registration_Role_{role}"] = reg_summary
        if isinstance(res_reg["body_json"], dict):
            data_obj = res_reg["body_json"].get("data") or res_reg["body_json"].get("result") or {}
            if isinstance(data_obj, dict) and data_obj.get("id"):
                acc["userId"] = str(data_obj["id"])
                acc["password_returned_plaintext"] = bool(data_obj.get("password"))

    # 3D: Duplicate registration check (Patient again with same phone/email)
    p_acc = accounts["patient"]
    b_dup, ct_dup = build_multipart({
        "NameAr": p_acc["nameAr"], "NameEn": p_acc["nameEn"], "TypeId": 1,
        "Email": p_acc["email"], "Phone": p_acc["phone"],
        "NationalId": p_acc["nationalId"], "UserName": p_acc["userName"], "Password": p_acc["password"],
    })
    res_dup = make_request("/api/v1/Registration/Registration", method="POST", headers={"Content-Type": ct_dup, "lang": "en"}, data=b_dup)
    evidence["registration_tests"]["Registration_duplicate_patient"] = {
        "status": res_dup["status"],
        "body_preview": (res_dup["body_text"] or "")[:500],
    }

    # 3E: Test Patient/Create & Doctor/Create (what frontend auth-service.ts ACTUALLY calls!)
    res_pat_create = json_post("/api/v1/Patient/Create", {
        "nameAr": f"مريض إنشاء {ts}",
        "nameEn": f"Audit PatCreate {ts}",
        "typeId": 1,
        "email": f"audit_patcreate_{ts}@example.com",
        "phone": f"015{str(ts + 44)[-8:]}",
        "nationalId": f"296{str(ts)[-8:]}444",
        "address": "Cairo",
        "userName": f"audit_patc_{ts}",
        "password": "AuditPass@2026!",
        "stateId": state_id,
        "cityId": city_id,
        "countryId": country_id,
    })
    evidence["registration_tests"]["Patient_Create_FrontendEndpoint"] = summarize_response(res_pat_create, synthetic_marker="Audit", mask_list_items=False)
    pat_create_id = None
    if isinstance(res_pat_create["body_json"], dict) and isinstance(res_pat_create["body_json"].get("data"), dict):
        pat_create_id = res_pat_create["body_json"]["data"].get("id")

    b_dc, ct_dc = build_multipart({
        "NameAr": f"دكتور إنشاء {ts}",
        "NameEn": f"Audit DocCreate {ts}",
        "TypeId": 2,
        "Email": f"audit_doccreate_{ts}@example.com",
        "Phone": f"015{str(ts + 55)[-8:]}",
        "NationalId": f"286{str(ts)[-8:]}555",
        "Address": "Cairo",
        "UserName": f"audit_docc_{ts}",
        "Password": "AuditPass@2026!",
        "License": "LIC-AUDIT-001",
    })
    res_doc_create = make_request("/api/v1/Doctor/Create", method="POST", headers={"Content-Type": ct_dc, "lang": "en"}, data=b_dc)
    evidence["registration_tests"]["Doctor_Create_FrontendEndpoint"] = {
        "status": res_doc_create["status"],
        "body_preview": (res_doc_create["body_text"] or "")[:600],
    }

    # ------------------------------------------------------------------
    # 4. LOGIN & AUTH ENDPOINTS MATRIX
    # ------------------------------------------------------------------
    tokens = {}
    for role, acc in accounts.items():
        # Missing loginType (Frontend Login bug!)
        r_no_lt = json_post("/api/v1/Users/Login", {"userName": acc["phone"], "password": acc["password"]})
        # loginType with phone
        r_phone = json_post("/api/v1/Users/Login", {"loginType": acc["typeId"], "userName": acc["phone"], "password": acc["password"]})
        # loginType with email
        r_email = json_post("/api/v1/Users/Login", {"loginType": acc["typeId"], "userName": acc["email"], "password": acc["password"]})
        # loginType with userName
        r_uname = json_post("/api/v1/Users/Login", {"loginType": acc["typeId"], "userName": acc["userName"], "password": acc["password"]})
        # wrong password
        cred = acc["phone"] if role == "patient" else acc["email"]
        r_badpw = json_post("/api/v1/Users/Login", {"loginType": acc["typeId"], "userName": cred, "password": "WrongPassword999!"})

        tok = None
        for r in (r_phone, r_email, r_uname):
            if r["status"] == 200 and isinstance(r["body_json"], dict):
                d = r["body_json"].get("data")
                if isinstance(d, dict) and d.get("token"):
                    tok = d["token"]
                    # Capture exact userId/patientId/doctorId from login payload!
                    acc["login_data_keys"] = list(d.keys())
                    acc["login_id"] = d.get("id") or d.get("userId") or d.get("patientId") or d.get("doctorId")
                    break
        if tok:
            tokens[role] = tok

        evidence["login_and_auth_tests"][f"Users_Login_{role}"] = {
            "missing_loginType": summarize_response(r_no_lt, mask_list_items=False),
            "with_phone": summarize_response(r_phone, mask_list_items=False),
            "with_email": summarize_response(r_email, mask_list_items=False),
            "with_username": summarize_response(r_uname, mask_list_items=False),
            "wrong_password": summarize_response(r_badpw, mask_list_items=False),
            "jwt_decoded": decode_jwt_safe(tok) if tok else None,
        }

    # Test legacy / duplicate auth endpoints
    r_pat_login = json_post("/api/v1/Patient/Login", {"loginType": 1, "userName": accounts["patient"]["phone"], "password": accounts["patient"]["password"]})
    r_api_pat = json_post("/api/Patient", {"loginType": 1, "userName": accounts["patient"]["phone"], "password": accounts["patient"]["password"]})
    r_api_users = json_post("/api/Users", {"loginType": 1, "userName": accounts["patient"]["phone"], "password": accounts["patient"]["password"]})
    r_backdoor = api_post_query("/api/Patient/AuthenticatUser?userName=AUDIT_UNAUTH_PROBE&password=INVALID_PASSWORD")
    evidence["login_and_auth_tests"]["Legacy_Duplicate_Auth_Endpoints"] = {
        "POST_/api/v1/Patient/Login": summarize_response(r_pat_login, mask_list_items=False),
        "POST_/api/Patient": summarize_response(r_api_pat, mask_list_items=False),
        "POST_/api/Users": summarize_response(r_api_users, mask_list_items=False),
        "POST_/api/Patient/AuthenticatUser_InvalidCreds": summarize_response(r_backdoor, mask_list_items=False),
    }

    # Resolve real entity IDs for our synthetic Patient, Doctor, Pharmacist via JWT or GetAll
    pat_tok = tokens.get("patient")
    doc_tok = tokens.get("doctor")
    phm_tok = tokens.get("pharmacist")

    def find_entity_id(endpoint, match_email_or_phone, tok):
        r = api_get(f"{endpoint}?PageNumber=1&PageSize=500", token=tok)
        if r["status"] == 200 and isinstance(r["body_json"], dict):
            arr = r["body_json"].get("result") or []
            for item in arr:
                if isinstance(item, dict) and (item.get("email") == match_email_or_phone or item.get("phone") == match_email_or_phone):
                    return item.get("id")
        return None

    pat_claims = (evidence["login_and_auth_tests"].get("Users_Login_patient", {}).get("jwt_decoded") or {}).get("claims") or {}
    doc_claims = (evidence["login_and_auth_tests"].get("Users_Login_doctor", {}).get("jwt_decoded") or {}).get("claims") or {}
    phm_claims = (evidence["login_and_auth_tests"].get("Users_Login_pharmacist", {}).get("jwt_decoded") or {}).get("claims") or {}

    def claim_uid(c):
        return c.get("uid") or c.get("sub") or c.get("nameid") or c.get("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")

    pat_id = accounts["patient"].get("userId") or accounts["patient"].get("login_id") or claim_uid(pat_claims) or find_entity_id("/api/v1/Patient/GetAll", accounts["patient"]["email"], pat_tok)
    doc_id = accounts["doctor"].get("userId") or accounts["doctor"].get("login_id") or claim_uid(doc_claims) or find_entity_id("/api/v1/Doctor/GetAll", accounts["doctor"]["email"], doc_tok)
    phm_id = accounts["pharmacist"].get("userId") or accounts["pharmacist"].get("login_id") or claim_uid(phm_claims) or find_entity_id("/api/v1/Doctor/GetAll", accounts["pharmacist"]["email"], phm_tok)

    # Check Login JWT claims for actual IDs ("uid", "nameid", "sub", etc.)
    for role, tok_info_key in [("patient", "Users_Login_patient"), ("doctor", "Users_Login_doctor"), ("pharmacist", "Users_Login_pharmacist")]:
        claims = (evidence["login_and_auth_tests"].get(tok_info_key, {}).get("jwt_decoded") or {}).get("claims") or {}
        evidence["login_and_auth_tests"][tok_info_key]["resolved_account_ids"] = {
            "from_registration": accounts[role].get("userId"),
            "from_login_data": accounts[role].get("login_id"),
            "jwt_claim_keys": list(claims.keys()),
            "jwt_sub_or_uid": claims.get("sub") or claims.get("uid") or claims.get("nameid") or claims.get("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"),
        }

    # Check if Registration ID exists in Patient/getById vs Doctor/getById!
    if pat_id:
        r_pgid = api_get(f"/api/v1/Patient/getById?id={urllib.parse.quote(str(pat_id))}", token=pat_tok)
        evidence["login_and_auth_tests"]["Patient_getById_own_synthetic"] = summarize_response(r_pgid, synthetic_marker="Audit", mask_list_items=False)
    if doc_id:
        r_dgid = api_get(f"/api/v1/Doctor/getById?id={urllib.parse.quote(str(doc_id))}", token=doc_tok)
        evidence["login_and_auth_tests"]["Doctor_getById_own_synthetic"] = summarize_response(r_dgid, synthetic_marker="Audit", mask_list_items=False)
    if phm_id:
        r_phgid = api_get(f"/api/v1/Doctor/getById?id={urllib.parse.quote(str(phm_id))}", token=phm_tok)
        evidence["login_and_auth_tests"]["Pharmacist_via_Doctor_getById_own_synthetic"] = summarize_response(r_phgid, synthetic_marker="Audit", mask_list_items=False)

    # Search Patients on DashBoard/GetPatients by our synthetic patient phone/name!
    r_dash_search = api_get(f"/api/v1/DashBoard/GetPatients?SearchWord={urllib.parse.quote(accounts['patient']['phone'])}", token=doc_tok)
    evidence["dashboard_and_overlap_tests"]["DashBoard_GetPatients_synthetic_search"] = summarize_response(r_dash_search, synthetic_marker="Audit", mask_list_items=False)

    # ------------------------------------------------------------------
    # 5. UNAUTHENTICATED ACCESS CONTROL MATRIX ACROSS ALL READ ENDPOINTS
    # ------------------------------------------------------------------
    get_all_paths = [
        "/api/v1/Patient/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/Doctor/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/ChronicDiseases/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/CurrentMedications/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/MedicalHistory/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/PastMedicalHistory/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/PreviousSurgicalProcedures/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/EmergencyContact/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/LabTests/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/RadiologyTests/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/MedicalDiagnoses/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/OTC/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/Prescription/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/Requests/GetAll?PageNumber=1&PageSize=5",
        "/api/v1/DashBoard/GetPatients?SearchWord=Audit",
    ]
    for ep in get_all_paths:
        r_noauth = api_get(ep, token=None)
        r_badauth = api_get(ep, token="INVALID_JWT_TOKEN")
        evidence["unauthenticated_access_tests"][ep] = {
            "no_auth_status": r_noauth["status"],
            "invalid_token_status": r_badauth["status"],
            "no_auth_summary": summarize_response(r_noauth, synthetic_marker="Audit", mask_list_items=True),
        }

    # ------------------------------------------------------------------
    # 6. FULL CRUD + FILTERING + DELETE/DELETELIST TESTS ON ALL CLINICAL CATEGORIES
    # ------------------------------------------------------------------
    # Use pat_id / doc_id from Registration/Login, or fallback only to non-empty synthetic ID
    eff_pat_id = pat_id or "00000000-0000-0000-0000-000000000000"
    eff_doc_id = doc_id or "00000000-0000-0000-0000-000000000000"
    iso_now = now_iso()

    def test_crud_entity(name, base_path, create_payload, update_payload_fn, token, filter_qs, verify_delete_list=False, second_create_payload=None):
        entry = {}
        # Unauthenticated Create check (and immediately delete if allowed!)
        unauth_payload = dict(create_payload)
        if "name" in unauth_payload:
            unauth_payload["name"] = f"UnauthProbe {unauth_payload['name']}"
        r_unauth_post = json_post(f"{base_path}/Create", unauth_payload, token=None)
        entry["unauth_create_status"] = r_unauth_post["status"]
        if isinstance(r_unauth_post["body_json"], dict):
            ud = r_unauth_post["body_json"].get("data") or r_unauth_post["body_json"].get("result")
            if isinstance(ud, dict) and ud.get("id") is not None:
                api_post_query(f"{base_path}/delete?id={urllib.parse.quote(str(ud['id']))}", token=token)

        # Create (Authenticated)
        r_create = json_post(f"{base_path}/Create", create_payload, token=token)
        entry["create"] = summarize_response(r_create, synthetic_marker="Audit", mask_list_items=False)

        created_id = None
        if isinstance(r_create["body_json"], dict):
            d = r_create["body_json"].get("data") or r_create["body_json"].get("result")
            if isinstance(d, dict) and d.get("id") is not None:
                created_id = d["id"]
            elif isinstance(r_create["body_json"].get("id"), (int, str)):
                created_id = r_create["body_json"]["id"]

        # Filtered GetAll
        r_filt = api_get(f"{base_path}/GetAll?PageNumber=1&PageSize=50&{filter_qs}", token=token)
        entry["get_all_filtered"] = summarize_response(r_filt, synthetic_marker="Audit", mask_list_items=False)
        if created_id is None:
            for it in extract_items(r_filt["body_json"]):
                if isinstance(it, dict) and synth_tag in json.dumps(it, ensure_ascii=False):
                    created_id = it.get("id")
                    break

        entry["resolved_created_id"] = created_id

        if created_id is not None:
            # getById
            r_gbi = api_get(f"{base_path}/getById?id={urllib.parse.quote(str(created_id))}", token=token)
            entry["get_by_id"] = summarize_response(r_gbi, synthetic_marker="Audit", mask_list_items=False)

            # Update
            upd_body = update_payload_fn(created_id)
            r_upd = json_post(f"{base_path}/Update", upd_body, token=token)
            entry["update"] = summarize_response(r_upd, synthetic_marker="Audit", mask_list_items=False)

            # getById after Update
            r_gbi2 = api_get(f"{base_path}/getById?id={urllib.parse.quote(str(created_id))}", token=token)
            entry["get_by_id_after_update"] = summarize_response(r_gbi2, synthetic_marker="Audit", mask_list_items=False)

            # Delete single
            r_del = api_post_query(f"{base_path}/delete?id={urllib.parse.quote(str(created_id))}", token=token)
            entry["delete"] = summarize_response(r_del, synthetic_marker="Audit", mask_list_items=False)

            # getById after delete
            r_gbi3 = api_get(f"{base_path}/getById?id={urllib.parse.quote(str(created_id))}", token=token)
            entry["get_by_id_after_delete"] = summarize_response(r_gbi3, synthetic_marker="Audit", mask_list_items=False)

        if verify_delete_list and second_create_payload:
            r_c2 = json_post(f"{base_path}/Create", second_create_payload, token=token)
            c2_id = None
            if isinstance(r_c2["body_json"], dict):
                d2 = r_c2["body_json"].get("data") or r_c2["body_json"].get("result")
                if isinstance(d2, dict):
                    c2_id = d2.get("id")
            if c2_id is not None:
                # Test DeleteList with integer array vs object
                r_dl = json_post(f"{base_path}/DeleteList", [c2_id], token=token)
                entry["delete_list_int_array"] = summarize_response(r_dl, mask_list_items=False)
                # Ensure cleanup if array failed
                if r_dl["status"] >= 400:
                    api_post_query(f"{base_path}/delete?id={c2_id}", token=token)

        evidence["entity_crud_and_filtering_tests"][name] = entry
        return created_id

    # Keep track of a few persistent items momentarily so DashBoard/GetPatientDetailsById can see them, then delete them!
    crud_specs = [
        (
            "AllergyMenu",
            "/api/v1/AllergyMenu",
            {"id": 0, "name": f"Penicillin {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            lambda cid: {"id": cid, "name": f"Penicillin Updated {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            pat_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            True,
            {"id": 0, "name": f"DeleteList Probe {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
        ),
        (
            "ChronicDiseases",
            "/api/v1/ChronicDiseases",
            {"id": 0, "name": f"Hypertension {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            lambda cid: {"id": cid, "name": f"Hypertension Updated {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            pat_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "CurrentMedications",
            "/api/v1/CurrentMedications",
            {"id": 0, "name": f"Lisinopril 10mg {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            lambda cid: {"id": cid, "name": f"Lisinopril 20mg {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            pat_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "PastMedicalHistory_uses_userId",
            "/api/v1/PastMedicalHistory",
            {"id": 0, "name": f"Past Pneumonia {synth_tag}", "userId": eff_pat_id, "date": iso_now},
            lambda cid: {"id": cid, "name": f"Past Pneumonia Updated {synth_tag}", "userId": eff_pat_id, "date": iso_now},
            pat_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "MedicalHistory_uses_patientId_doctorId_pharmacyCols",
            "/api/v1/MedicalHistory",
            {"id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"MedHist Event {synth_tag}", "description": "Audit desc", "note": "Audit note", "results": "Resolved", "statusId": 1, "pharmacyName": "Unused?", "pharmacyDescription": "N/A", "pharmacyDoctorName": "Dr Audit", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"MedHist Event Updated {synth_tag}", "description": "Audit desc 2", "note": "Audit note 2", "results": "Resolved", "statusId": 2, "pharmacyName": "Unused?", "pharmacyDescription": "N/A", "pharmacyDoctorName": "Dr Audit", "date": iso_now},
            doc_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "PreviousSurgicalProcedures",
            "/api/v1/PreviousSurgicalProcedures",
            {"id": 0, "name": f"Appendectomy {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            lambda cid: {"id": cid, "name": f"Appendectomy Updated {synth_tag}", "patientId": eff_pat_id, "date": iso_now},
            pat_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "EmergencyContact",
            "/api/v1/EmergencyContact",
            {"id": 0, "patientId": eff_pat_id, "name": f"Emergency Kin {synth_tag}", "phoneNumber": "01099887766", "relationShip": "Sibling", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "name": f"Emergency Kin Updated {synth_tag}", "phoneNumber": "01099887766", "relationShip": "Parent", "date": iso_now},
            pat_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "LabTests",
            "/api/v1/LabTests",
            {"id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"HbA1c {synth_tag}", "description": "Glycemic control", "note": "Routine", "results": "6.4%", "statusId": 1, "labName": "Audit Lab", "labDescription": "Cairo", "labDoctorName": "Dr Lab", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"HbA1c Updated {synth_tag}", "description": "Glycemic control", "note": "Routine", "results": "6.2%", "statusId": 2, "labName": "Audit Lab", "labDescription": "Cairo", "labDoctorName": "Dr Lab", "date": iso_now},
            doc_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "RadiologyTests",
            "/api/v1/RadiologyTests",
            {"id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"Chest X-Ray {synth_tag}", "description": "PA view", "note": "Routine", "results": "Normal", "statusId": 1, "radiologyCenterName": "Audit Scan", "radiologyDescription": "Giza", "radiologyDoctorName": "Dr Rad", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"Chest X-Ray Updated {synth_tag}", "description": "PA/Lat", "note": "Routine", "results": "Clear lungs", "statusId": 2, "radiologyCenterName": "Audit Scan", "radiologyDescription": "Giza", "radiologyDoctorName": "Dr Rad", "date": iso_now},
            doc_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "MedicalDiagnoses",
            "/api/v1/MedicalDiagnoses",
            {"id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"T2DM {synth_tag}", "description": "E11.9", "note": "Controlled", "results": "Active", "statusId": 1, "pharmacyName": "N/A", "pharmacyDescription": "N/A", "pharmacyDoctorName": "Dr Audit", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"T2DM Updated {synth_tag}", "description": "E11.9", "note": "Well controlled", "results": "Active", "statusId": 2, "pharmacyName": "N/A", "pharmacyDescription": "N/A", "pharmacyDoctorName": "Dr Audit", "date": iso_now},
            doc_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "OTC",
            "/api/v1/OTC",
            {"id": 0, "patientId": eff_pat_id, "doctorId": phm_id or eff_doc_id, "name": f"Paracetamol 500mg {synth_tag}", "description": "OTC analgesia", "note": "After meals", "results": "20 tabs", "statusId": 2, "pharmacyName": "Audit Pharmacy", "pharmacyDescription": "Cairo", "pharmacyDoctorName": "PharmD Audit", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "doctorId": phm_id or eff_doc_id, "name": f"Paracetamol Updated {synth_tag}", "description": "OTC analgesia", "note": "PRN", "results": "10 tabs", "statusId": 2, "pharmacyName": "Audit Pharmacy", "pharmacyDescription": "Cairo", "pharmacyDoctorName": "PharmD Audit", "date": iso_now},
            phm_tok or doc_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
        (
            "Prescription",
            "/api/v1/Prescription",
            {"id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"Amoxicillin 500mg {synth_tag}", "description": "3x daily 7 days", "note": "Take with food", "results": "21 capsules", "date": iso_now},
            lambda cid: {"id": cid, "patientId": eff_pat_id, "doctorId": eff_doc_id, "name": f"Amoxicillin Updated {synth_tag}", "description": "3x daily 5 days", "note": "Take with food", "results": "15 capsules", "date": iso_now},
            doc_tok,
            f"Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}",
            False, None,
        ),
    ]

    for spec in crud_specs:
        test_crud_entity(*spec)

    # Also test OTC with hardcoded string IDs like src/app/pharmacist/otc/page.tsx sends ("PT-10482", "phm-current")
    r_otc_bug = json_post("/api/v1/OTC/Create", {
        "patientId": "PT-10482",
        "doctorId": "phm-current",
        "name": f"FrontendHardcodedIDsTest {synth_tag}",
        "description": "Test",
        "results": "1 unit",
        "pharmacyName": "Audit Pharmacy",
        "statusId": 2,
        "date": iso_now,
    }, token=phm_tok or doc_tok)
    evidence["entity_crud_and_filtering_tests"]["OTC_Create_Frontend_NonUUID_Strings"] = summarize_response(r_otc_bug, mask_list_items=False)
    # Clean up if succeeded
    if r_otc_bug["status"] == 200:
        r_otc_list = api_get("/api/v1/OTC/GetAll?Filter.PatientId=PT-10482", token=phm_tok)
        for it in extract_items(r_otc_list["body_json"]):
            if isinstance(it, dict) and synth_tag in str(it.get("name", "")):
                api_post_query(f"/api/v1/OTC/delete?id={it['id']}", token=phm_tok)

    # ------------------------------------------------------------------
    # 7. REQUESTS + DASHBOARD WORKFLOW + OVERLAP TESTS
    # ------------------------------------------------------------------
    # Create an access request from synthetic doctor -> synthetic patient
    req_create = json_post("/api/v1/Requests/Create", {
        "id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id,
        "statusId": 1, "note": f"Audit consent test {synth_tag}", "date": iso_now,
    }, token=doc_tok)
    evidence["dashboard_and_overlap_tests"]["Requests_Create"] = summarize_response(req_create, synthetic_marker="Audit", mask_list_items=False)

    # Find the created request id
    r_reqs_pat = api_get(f"/api/v1/Requests/GetAll?Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}", token=pat_tok)
    evidence["dashboard_and_overlap_tests"]["Requests_GetAll_FilterPatientId"] = summarize_response(r_reqs_pat, synthetic_marker="Audit", mask_list_items=False)

    req_id = None
    for it in extract_items(r_reqs_pat["body_json"]):
        if isinstance(it, dict) and synth_tag in str(it.get("note", "")):
            req_id = it.get("id")
            break

    # Test DashBoard endpoints BEFORE approval and AFTER approval
    evidence["dashboard_and_overlap_tests"]["DashBoard_GetDoctorsDashBoard"] = summarize_response(
        api_get(f"/api/v1/DashBoard/GetDoctorsDashBoard?id={urllib.parse.quote(str(eff_doc_id))}", token=doc_tok), mask_list_items=False
    )
    evidence["dashboard_and_overlap_tests"]["DashBoard_DoctorsRequestsStatusTypeCount"] = summarize_response(
        api_get(f"/api/v1/DashBoard/DoctorsRequestsStatusTypeCount?Id={urllib.parse.quote(str(eff_doc_id))}", token=doc_tok), mask_list_items=False
    )
    evidence["dashboard_and_overlap_tests"]["DashBoard_GetDoctorsPatientsRequets_Status1"] = summarize_response(
        api_get(f"/api/v1/DashBoard/GetDoctorsPatientsRequets?Id={urllib.parse.quote(str(eff_doc_id))}&StatusId=1", token=doc_tok), mask_list_items=False
    )
    # Seed one temporary allergy and one temporary lab test to inspect populated GetPatientDetailsById shape, then delete
    temp_al_id = None
    r_ta = json_post("/api/v1/AllergyMenu/Create", {"id": 0, "name": f"TempDetailsProbe {synth_tag}", "patientId": eff_pat_id, "date": iso_now}, token=pat_tok)
    if isinstance(r_ta["body_json"], dict) and isinstance(r_ta["body_json"].get("data"), dict):
        temp_al_id = r_ta["body_json"]["data"].get("id")
    evidence["dashboard_and_overlap_tests"]["DashBoard_GetPatientDetailsById_populated_probe"] = summarize_response(
        api_get(f"/api/v1/DashBoard/GetPatientDetailsById?Id={urllib.parse.quote(str(eff_pat_id))}", token=doc_tok), synthetic_marker="Audit", mask_list_items=False
    )
    if temp_al_id is not None:
        api_post_query(f"/api/v1/AllergyMenu/delete?id={temp_al_id}", token=pat_tok)
    evidence["dashboard_and_overlap_tests"]["DashBoard_GetPatientDetailsById_before_cleanup"] = summarize_response(
        api_get(f"/api/v1/DashBoard/GetPatientDetailsById?Id={urllib.parse.quote(str(eff_pat_id))}", token=doc_tok), mask_list_items=False
    )

    # Approve via DashBoard/PatientsRequetsApprove vs Requests/Update & check RBAC!
    if req_id is not None:
        # Check if a DOCTOR can approve their OWN request via GET PatientsRequetsApprove!
        r_doc_approve_own = api_get(f"/api/v1/DashBoard/PatientsRequetsApprove?id={req_id}&StatusId=2", token=doc_tok)
        evidence["rbac_cross_role_tests"]["Doctor_Calling_PatientsRequetsApprove_OnOwnRequest"] = summarize_response(r_doc_approve_own, mask_list_items=False)

        # Check DashBoard/GetDoctorsPatients AFTER approval
        evidence["dashboard_and_overlap_tests"]["DashBoard_GetDoctorsPatients_AfterApproval"] = summarize_response(
            api_get(f"/api/v1/DashBoard/GetDoctorsPatients?Id={urllib.parse.quote(str(eff_doc_id))}", token=doc_tok), mask_list_items=False
        )

        # Also test Requests/Update
        r_req_upd = json_post("/api/v1/Requests/Update", {
            "id": req_id, "patientId": eff_pat_id, "doctorId": eff_doc_id,
            "statusId": 3, "note": f"Updated {synth_tag}", "date": iso_now,
        }, token=pat_tok)
        evidence["dashboard_and_overlap_tests"]["Requests_Update_by_Patient"] = summarize_response(r_req_upd, mask_list_items=False)

        # Clean up request
        r_req_del = api_post_query(f"/api/v1/Requests/delete?id={req_id}", token=pat_tok or doc_tok)
        evidence["cleanup"].append({"entity": "Requests", "id": req_id, "status": r_req_del["status"]})

    # ------------------------------------------------------------------
    # 8. CROSS-ROLE & PROFILE UPDATE TESTS
    # ------------------------------------------------------------------
    # Patient creating a prescription (should be forbidden for patient, let's test!)
    r_pat_rx = json_post("/api/v1/Prescription/Create", {
        "id": 0, "patientId": eff_pat_id, "doctorId": eff_doc_id,
        "name": f"RBAC Probe Rx {synth_tag}", "description": "Should fail if RBAC enforced", "note": "Audit", "results": "N/A", "date": iso_now,
    }, token=pat_tok)
    evidence["rbac_cross_role_tests"]["Patient_Calling_Prescription_Create"] = summarize_response(r_pat_rx, mask_list_items=False)
    if r_pat_rx["status"] == 200:
        # Clean up if RBAC didn't block it
        r_list = api_get(f"/api/v1/Prescription/GetAll?Filter.PatientId={urllib.parse.quote(str(eff_pat_id))}", token=doc_tok)
        for it in extract_items(r_list["body_json"]):
            if isinstance(it, dict) and synth_tag in str(it.get("name", "")):
                api_post_query(f"/api/v1/Prescription/delete?id={it['id']}", token=doc_tok)

    # Test Patient/Update on own synthetic patient
    if pat_id:
        r_pu = json_post("/api/v1/Patient/Update", {
            "id": pat_id,
            "nameAr": accounts["patient"]["nameAr"],
            "nameEn": f"{accounts['patient']['nameEn']} Upd",
            "birthDate": "1990-01-15T00:00:00Z",
            "typeId": 1,
            "email": accounts["patient"]["email"],
            "nationalId": accounts["patient"]["nationalId"],
            "address": "Updated Audit Address",
            "phone": accounts["patient"]["phone"],
            "userName": accounts["patient"]["userName"],
            "stateId": state_id,
            "cityId": city_id,
            "countryId": country_id,
        }, token=pat_tok)
        evidence["entity_crud_and_filtering_tests"]["Patient_Update_OwnSynthetic"] = summarize_response(r_pu, mask_list_items=False)

    # Test Doctor/Update (JSON as Swagger defines!) on own synthetic doctor
    if doc_id:
        r_du = json_post("/api/v1/Doctor/Update", {
            "id": doc_id,
            "nameAr": accounts["doctor"]["nameAr"],
            "nameEn": f"{accounts['doctor']['nameEn']} Upd",
            "birthDate": "1990-01-15T00:00:00Z",
            "typeId": 2,
            "email": accounts["doctor"]["email"],
            "phone": accounts["doctor"]["phone"],
            "nationalId": accounts["doctor"]["nationalId"],
            "address": "Updated Clinic Address",
            "userName": accounts["doctor"]["userName"],
            "stateId": state_id,
            "cityId": city_id,
            "license": "LIC-UPD-01",
        }, token=doc_tok)
        evidence["entity_crud_and_filtering_tests"]["Doctor_Update_OwnSynthetic_JSON"] = summarize_response(r_du, mask_list_items=False)

    # Clean up synthetic accounts (Patient, Doctor, Pharmacist)
    for label, endpoint, uid, tok in [
        ("Patient", "/api/v1/Patient/delete", pat_id, pat_tok),
        ("PatientCreateTest", "/api/v1/Patient/delete", pat_create_id, pat_tok),
        ("Doctor", "/api/v1/Doctor/delete", doc_id, doc_tok),
        ("Pharmacist", "/api/v1/Doctor/delete", phm_id, phm_tok),
    ]:
        if uid:
            rc = api_post_query(f"{endpoint}?id={urllib.parse.quote(str(uid))}", token=tok)
            evidence["cleanup"].append({
                "entity": label,
                "id": str(uid),
                "status": rc["status"],
                "body": summarize_response(rc, mask_list_items=False),
            })

    os.makedirs(os.path.dirname(OUT_EVIDENCE), exist_ok=True)
    with open(OUT_EVIDENCE, "w", encoding="utf-8") as f:
        json.dump(evidence, f, indent=2, ensure_ascii=False)
    print(f"[{now_iso()}] Finished! Evidence written to {OUT_EVIDENCE}")


if __name__ == "__main__":
    run_audit()
