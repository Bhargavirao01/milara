#!/usr/bin/env python3
"""
Milara — Self-contained local server & Gemini AI Proxy.
Zero third-party dependencies (Python 3 standard library only).

Usage:
    python3 server.py
Then open http://127.0.0.1:8080
"""

from __future__ import annotations

import json
import mimetypes
import os
import posixpath
import sys
import tempfile
import threading
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"
DATA_DIR = BASE_DIR / "data"
SEED_FILE = DATA_DIR / "seed.json"
STATE_FILE = DATA_DIR / "milara_state.json"
ENV_FILE = BASE_DIR / ".env"

STATE_LOCK = threading.Lock()
DEFAULT_MODEL = "gemini-3.8-flash"
GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"

ALLOWED_MODELS = {
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-2.0-flash",
}

MCM_DIMENSIONS = [
    "Core Values",
    "Communication Style",
    "Emotional Awareness",
    "Lifestyle",
    "Family Expectations",
    "Financial Outlook",
    "Career Alignment",
    "Parenting Philosophy",
    "Personal Growth",
    "Long-term Vision",
]


def load_dotenv(path: Path) -> None:
    """Minimal .env parser without external dependencies."""
    if not path.exists():
        return
    try:
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val
    except OSError as exc:
        print(f"[milara] Warning: could not read .env: {exc}", file=sys.stderr)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def read_json_file(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return default


def atomic_write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".milara_", suffix=".json", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, ensure_ascii=False)
        os.replace(tmp_path, path)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


def load_state() -> Dict[str, Any]:
    with STATE_LOCK:
        if STATE_FILE.exists():
            data = read_json_file(STATE_FILE)
            if isinstance(data, dict):
                return data
        seed = read_json_file(SEED_FILE, {})
        if not isinstance(seed, dict):
            seed = {}
        return seed


def save_state(state: Dict[str, Any]) -> None:
    with STATE_LOCK:
        state["updatedAt"] = utc_now_iso()
        atomic_write_json(STATE_FILE, state)


def sanitize_model(model: Optional[str]) -> str:
    env_model = (os.environ.get("GEMINI_MODEL") or DEFAULT_MODEL).strip()
    candidate = (model or env_model or DEFAULT_MODEL).strip()
    # Allow explicit gemini-* model names safely
    if candidate.startswith("gemini-") and all(c.isalnum() or c in "-." for c in candidate):
        return candidate
    return DEFAULT_MODEL


def resolve_api_key(headers: Any) -> Tuple[str, str]:
    header_key = (headers.get("X-Gemini-Key") or "").strip()
    if header_key:
        return header_key, "session_header"
    env_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    if env_key:
        return env_key, "server_env"
    return "", "none"


def extract_json_object(text: str) -> Optional[Dict[str, Any]]:
    """Extract the first valid JSON object from model output text."""
    text = text.strip()
    if not text:
        return None
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    try:
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end > start:
        try:
            parsed = json.loads(text[start : end + 1])
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            return None
    return None


def call_gemini(
    api_key: str,
    model: str,
    system_instruction: str,
    prompt: str,
    response_mime_type: str = "application/json",
    timeout: int = 35,
) -> Dict[str, Any]:
    """Call Gemini REST generateContent endpoint via Python stdlib."""
    safe_model = sanitize_model(model)
    url = f"{GEMINI_API_BASE}/{urllib.parse.quote(safe_model, safe='-._')}:generateContent"
    body: Dict[str, Any] = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": response_mime_type,
        },
    }
    raw_body = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=raw_body,
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            resp_data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            err_json = json.loads(exc.read().decode("utf-8"))
            detail = err_json.get("error", {}).get("message", "")
        except Exception:
            detail = f"HTTP {exc.code}"
        raise RuntimeError(f"Gemini API error ({exc.code}): {detail or 'Request rejected'}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Network error contacting Gemini API: {exc.reason}") from exc

    candidates = resp_data.get("candidates") or []
    if not candidates:
        raise RuntimeError("Gemini returned no candidates.")
    parts = (candidates[0].get("content") or {}).get("parts") or []
    text = "".join(p.get("text", "") for p in parts if isinstance(p, dict)).strip()
    if not text:
        raise RuntimeError("Gemini returned an empty response.")
    return {"text": text, "model": safe_model, "usage": resp_data.get("usageMetadata", {})}


def append_audit_event(action: str, actor: str, category: str, summary: str) -> None:
    try:
        state = load_state()
        logs = state.setdefault("auditLogs", [])
        logs.insert(
            0,
            {
                "id": f"AUD-{len(logs) + 1001}",
                "timestamp": utc_now_iso(),
                "actor": actor,
                "category": category,
                "action": action,
                "summary": summary,
            },
        )
        state["auditLogs"] = logs[:150]
        save_state(state)
    except Exception:
        pass


class MilaraHandler(BaseHTTPRequestHandler):
    server_version = "MilaraServer/1.0"

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stdout.write(f"[milara] {self.address_string()} - {fmt % args}\n")

    def _add_security_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")

    def _send_json(self, status: int, payload: Dict[str, Any]) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self._add_security_headers()
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0:
            return {}
        if length > 5 * 1024 * 1024:
            raise ValueError("Payload too large")
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("Expected JSON object")
        return data

    def _serve_static(self, req_path: str) -> None:
        clean = posixpath.normpath(urllib.parse.unquote(req_path.split("?", 1)[0]))
        if clean in ("", "/"):
            clean = "/index.html"
        rel = clean.lstrip("/")
        if ".." in rel.split("/"):
            self._send_json(403, {"error": "Forbidden"})
            return
        file_path = (PUBLIC_DIR / rel).resolve()
        try:
            file_path.relative_to(PUBLIC_DIR.resolve())
        except ValueError:
            self._send_json(403, {"error": "Forbidden"})
            return
        if not file_path.exists() or not file_path.is_file():
            # SPA fallback for non-asset routes
            if "." not in Path(rel).name:
                file_path = PUBLIC_DIR / "index.html"
            else:
                self._send_json(404, {"error": "Not found"})
                return
        content_type, _ = mimetypes.guess_type(str(file_path))
        if file_path.suffix == ".svg":
            content_type = "image/svg+xml"
        elif file_path.suffix == ".js":
            content_type = "application/javascript; charset=utf-8"
        elif file_path.suffix == ".css":
            content_type = "text/css; charset=utf-8"
        elif file_path.suffix == ".html":
            content_type = "text/html; charset=utf-8"
        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache" if file_path.suffix in {".html", ".js", ".css"} else "public, max-age=3600")
        self._add_security_headers()
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._send_json(200, {"status": "ok", "service": "Milara", "timestamp": utc_now_iso()})
            return

        if path == "/api/config":
            self._send_json(200, {"publicDemoMode": is_public_demo_mode()})
            return

        if path == "/api/ai/status":
            api_key, source = resolve_api_key(self.headers)
            self._send_json(
                200,
                {
                    "configured": bool(api_key),
                    "source": source,
                    "model": sanitize_model(self.headers.get("X-Gemini-Model")),
                    "allowedModels": sorted(ALLOWED_MODELS),
                },
            )
            return

        if path == "/api/state":
            state = load_state()
            self._send_json(200, {"ok": True, "state": state})
            return

        self._serve_static(path)

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON body: {exc}"})
            return

        if path == "/api/state":
            if is_public_demo_mode():
                self._send_json(200, {"ok": True, "localOnly": True, "note": "Public demo keeps changes isolated per browser."})
                return
            incoming = body.get("state")
            if not isinstance(incoming, dict):
                self._send_json(400, {"error": "Expected state object"})
                return
            save_state(incoming)
            self._send_json(200, {"ok": True, "updatedAt": incoming.get("updatedAt")})
            return

        if path == "/api/reset":
            seed = read_json_file(SEED_FILE, {})
            if not is_public_demo_mode() and isinstance(seed, dict):
                save_state(seed)
            self._send_json(200, {"ok": True, "state": seed, "localOnly": is_public_demo_mode()})
            return

        if path == "/api/waitlist":
            email = str(body.get("email") or "").strip().lower()
            name = str(body.get("name") or "").strip()
            city = str(body.get("city") or "").strip()
            intent = str(body.get("intent") or "Self").strip()
            if not email or "@" not in email:
                self._send_json(400, {"error": "Please enter a valid email address."})
                return
            state = load_state()
            waitlist = state.setdefault("waitlist", [])
            if any(w.get("email") == email for w in waitlist):
                self._send_json(200, {"ok": True, "duplicate": True, "position": len(waitlist) + 1240})
                return
            entry = {
                "id": f"WL-{len(waitlist) + 101}",
                "name": name or "Prospective Member",
                "email": email,
                "city": city or "India",
                "intent": intent,
                "createdAt": utc_now_iso(),
            }
            waitlist.insert(0, entry)
            save_state(state)
            append_audit_event("WAITLIST_JOINED", email, "Growth", f"Joined Milara waitlist from {entry['city']}")
            self._send_json(200, {"ok": True, "entry": entry, "position": len(waitlist) + 1240})
            return

        # AI Endpoints (require Gemini key via .env or X-Gemini-Key header)
        if path.startswith("/api/ai/"):
            self._handle_ai(path, body)
            return

        self._send_json(404, {"error": "Endpoint not found"})

    def _handle_ai(self, path: str, body: Dict[str, Any]) -> None:
        api_key, source = resolve_api_key(self.headers)
        model = sanitize_model(body.get("model") or self.headers.get("X-Gemini-Model"))

        if not api_key:
            self._send_json(
                503,
                {
                    "error": "GEMINI_API_KEY not configured",
                    "fallbackRecommended": True,
                    "message": "Set GEMINI_API_KEY in .env or enter a session key in AI Settings.",
                },
            )
            return

        try:
            if path == "/api/ai/test":
                result = call_gemini(
                    api_key=api_key,
                    model=model,
                    system_instruction="You are Milara's connectivity test responder. Reply with compact JSON only.",
                    prompt='Respond with {"status":"connected","note":"Milara Gemini AI ready"}',
                    timeout=20,
                )
                parsed = extract_json_object(result["text"]) or {"status": "connected", "note": result["text"][:120]}
                append_audit_event("AI_HEALTH_CHECK", f"Gemini ({source})", "AI Governance", f"Verified live connection to {result['model']}")
                self._send_json(200, {"ok": True, "mode": "gemini-live", "model": result["model"], "result": parsed})
                return

            if path == "/api/ai/interview":
                history = body.get("history") or []
                user_profile = body.get("profile") or {}
                covered = body.get("coveredDimensions") or []
                remaining = [d for d in MCM_DIMENSIONS if d not in covered]
                next_focus = remaining[0] if remaining else "Long-term Vision"

                system_instruction = (
                    "You are MAP™ (Milara Adaptive Profiling), a warm, empathetic, respectful, scientifically grounded "
                    "relationship intelligence interviewer for Milara — India's trusted AI-powered matchmaking platform. "
                    "Never make guarantees about marriage success. Avoid invasive medical or caste/community bias. "
                    "Follow Milara's 12 Core Principles: Trust Before Everything, People Before Algorithms, Privacy is a Human Right, "
                    "Families Matter Individuals Lead. Return STRICT JSON only."
                )
                prompt = (
                    f"User context: {json.dumps(user_profile, ensure_ascii=False)}\n"
                    f"Conversation history so far: {json.dumps(history[-10:], ensure_ascii=False)}\n"
                    f"Dimensions already assessed: {json.dumps(covered)}\n"
                    f"Remaining MCM™ dimensions: {json.dumps(remaining)}\n"
                    f"Preferred next dimension: {next_focus}\n\n"
                    "Based on the user's latest answer, produce STRICT JSON with this exact shape:\n"
                    "{\n"
                    '  "reflection": "1-2 warm sentences acknowledging what the user shared and why it matters",\n'
                    '  "scoredDimension": "one of the 10 exact MCM™ dimension names from the latest answer",\n'
                    '  "dimensionScore": 0-100 integer representing clarity/alignment signal,\n'
                    '  "behavioralTrait": "concise 3-5 word insight for their MBI™ profile",\n'
                    '  "nextDimension": "exact MCM™ dimension name for the next question",\n'
                    '  "nextQuestion": "one thoughtful, open-ended adaptive follow-up question",\n'
                    '  "quickReplies": ["3 concise realistic answer options under 12 words each"],\n'
                    '  "whyAsked": "1 short transparent sentence explaining why Milara asks this",\n'
                    '  "isComplete": boolean (true only if all 10 dimensions are covered)\n'
                    "}"
                )
                result = call_gemini(api_key, model, system_instruction, prompt)
                parsed = extract_json_object(result["text"])
                if not parsed:
                    raise RuntimeError("Could not parse structured JSON from Gemini interview response.")
                append_audit_event("MAP_INTERVIEW_TURN", "MAP™ Engine", "AI Governance", f"Live Gemini turn on {parsed.get('nextDimension', next_focus)} ({result['model']})")
                self._send_json(200, {"ok": True, "mode": "gemini-live", "model": result["model"], "data": parsed})
                return

            if path == "/api/ai/explain-match":
                user_profile = body.get("userProfile") or {}
                candidate = body.get("candidate") or {}
                scores = body.get("dimensionScores") or {}
                overall = body.get("overallScore")

                system_instruction = (
                    "You are MER™ (Milara Explainable Recommendations). Provide transparent, balanced, respectful, "
                    "non-sensational compatibility analysis as decision support — never a guarantee. "
                    "Highlight real strengths AND constructive differences to discuss. Respect both individual agency "
                    "and Indian/NRI family context when relevant. Return STRICT JSON only."
                )
                prompt = (
                    f"User Profile: {json.dumps(user_profile, ensure_ascii=False)}\n"
                    f"Candidate Profile: {json.dumps(candidate, ensure_ascii=False)}\n"
                    f"MCM™ 10-Dimension Alignment Scores: {json.dumps(scores)}\n"
                    f"Advisory Weighted Index: {overall}\n\n"
                    "Return STRICT JSON with this exact shape:\n"
                    "{\n"
                    '  "headline": "warm 8-14 word summary of why they may complement each other",\n'
                    '  "executiveSummary": "2-3 sentences of grounded, evidence-based compatibility narrative",\n'
                    '  "strengths": [{"title": "short title", "detail": "1-2 sentences citing specific profile/dimension signals"}],\n'
                    '  "differencesToExplore": [{"title": "short title", "detail": "1-2 constructive, respectful sentences"}],\n'
                    '  "discussionTopics": ["4 thoughtful, concrete conversation prompts for their first 2-3 chats"],\n'
                    '  "familyAlignmentNote": "1 balanced sentence about family expectations & autonomy",\n'
                    '  "advisoryNotice": "1 short Responsible AI reminder that compatibility scores support—not replace—human judgment."\n'
                    "}"
                )
                result = call_gemini(api_key, model, system_instruction, prompt)
                parsed = extract_json_object(result["text"])
                if not parsed:
                    raise RuntimeError("Could not parse structured JSON from Gemini MER™ response.")
                append_audit_event("MER_EXPLANATION", "MER™ Engine", "AI Governance", f"Generated explainable match brief for {candidate.get('id', 'candidate')} ({result['model']})")
                self._send_json(200, {"ok": True, "mode": "gemini-live", "model": result["model"], "data": parsed})
                return

            if path == "/api/ai/profile-summary":
                profile = body.get("profile") or {}
                system_instruction = (
                    "You write warm, authentic, dignified professional matchmaking biographies for Milara. "
                    "Avoid clichés, boasting, or exaggerated marketing tone. Never fabricate unverified credentials. "
                    "Return STRICT JSON only."
                )
                prompt = (
                    f"Create a concise, authentic profile summary from these verified/user-entered details:\n"
                    f"{json.dumps(profile, ensure_ascii=False)}\n\n"
                    'Return STRICT JSON: {"summary": "3-4 warm sentences (65-95 words)", "highlights": ["3 crisp tags"], "toneNote": "1 short line"}'
                )
                result = call_gemini(api_key, model, system_instruction, prompt)
                parsed = extract_json_object(result["text"])
                if not parsed:
                    raise RuntimeError("Could not parse structured JSON from Gemini summary response.")
                append_audit_event("AI_PROFILE_SUMMARY", "Milara AI", "AI Governance", f"Generated authentic profile summary ({result['model']})")
                self._send_json(200, {"ok": True, "mode": "gemini-live", "model": result["model"], "data": parsed})
                return

            if path == "/api/ai/conversation-starters":
                user_profile = body.get("userProfile") or {}
                candidate = body.get("candidate") or {}
                system_instruction = (
                    "You write respectful, thoughtful, culturally aware opening messages for Milara members. "
                    "No cheesy pickup lines, no invasive questions, keep each message under 32 words and natural. "
                    "Return STRICT JSON only."
                )
                prompt = (
                    f"Sender: {json.dumps(user_profile, ensure_ascii=False)}\n"
                    f"Recipient: {json.dumps(candidate, ensure_ascii=False)}\n\n"
                    'Return STRICT JSON: {"starters": [{"label": "2-3 word theme", "message": "opening message"}, {"label": "...", "message": "..."}, {"label": "...", "message": "..."}]}'
                )
                result = call_gemini(api_key, model, system_instruction, prompt)
                parsed = extract_json_object(result["text"])
                if not parsed:
                    raise RuntimeError("Could not parse structured JSON from Gemini starters response.")
                self._send_json(200, {"ok": True, "mode": "gemini-live", "model": result["model"], "data": parsed})
                return

            self._send_json(404, {"error": f"Unknown AI endpoint: {path}"})
        except Exception as exc:
            self._send_json(
                502,
                {
                    "error": str(exc),
                    "fallbackRecommended": True,
                },
            )


def is_public_demo_mode() -> bool:
    return os.environ.get("PUBLIC_DEMO_MODE", "").strip().lower() in {"1", "true", "yes"}


def main() -> None:
    load_dotenv(ENV_FILE)
    cloud_env = any(os.environ.get(k) for k in ("RENDER", "RAILWAY_ENVIRONMENT", "FLY_APP_NAME", "K_SERVICE"))
    default_host = "0.0.0.0" if (cloud_env or is_public_demo_mode()) else "127.0.0.1"
    host = os.environ.get("HOST", default_host)
    port = int(os.environ.get("PORT", "8080"))
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not STATE_FILE.exists() and SEED_FILE.exists():
        seed = read_json_file(SEED_FILE, {})
        if isinstance(seed, dict):
            atomic_write_json(STATE_FILE, seed)

    api_key = (os.environ.get("GEMINI_API_KEY") or "").strip()
    model = sanitize_model(os.environ.get("GEMINI_MODEL"))
    ai_state = f"LIVE ({model})" if api_key else "Advisory Fallback (set GEMINI_API_KEY in .env or AI Settings)"
    mode_label = "PUBLIC DEMO (per-browser isolated state)" if is_public_demo_mode() else "LOCAL (shared server state)"

    httpd = ThreadingHTTPServer((host, port), MilaraHandler)
    print(f"[milara] Serving Milara Enterprise MVP on http://{host}:{port}")
    print(f"[milara] Mode: {mode_label}")
    print(f"[milara] Gemini AI mode: {ai_state}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[milara] Shutting down.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
