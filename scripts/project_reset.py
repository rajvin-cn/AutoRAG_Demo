"""Full local environment reset -- automates every phase of
".personal/AutoRAG Local Environment Reset Guide.md" (Phases 1-10 + 12), and
folds in the 3 scripts this was previously split across (merged 07-Aug-2026):
    - reset_demo.py (Phase 6's table wipe was already a superset of its 9-table list)
    - seed_demo.py (now the standalone `seed-demo` subcommand -- see below)
    - cleanup_deleted_pipeline_chunks.py (now the `purge-chunks` subcommand)

Phase 12 (the manual MVP demo click-through: Login -> Configurator ->
Upload -> Retrieval -> Evaluation -> ... -> Audit Log) is a human UI
walkthrough and is only printed as a checklist at the end, not automated.

Subcommands:
    reset (default)  Clean environment ONLY -- Phases 1-10 below, then the
                      Phase 12 manual-testing checklist. Does NOT seed any
                      data. This is the standard command before every MVP
                      validation cycle: empty environment -> you manually
                      create a pipeline, upload a document, run evaluation,
                      validate every screen.
    seed-demo         Prepare a demo-ready environment: ensure backend/
                      frontend are up (reusing already-healthy instances,
                      same as reset's Phase 8/9), then create/reuse one demo
                      pipeline, upload the Ardenmoor annual report fixture,
                      run evaluation, and wait for it to complete. Run this
                      standalone before a demo -- it does NOT wipe anything
                      first; run `reset --yes` first if you want a clean
                      slate underneath it. If evaluation fails (e.g. a live
                      LLM provider quota/rate-limit issue -- a runtime
                      dependency problem, not a defect in this script), it
                      reports the failure clearly and exits 0 -- pipeline
                      creation and document ingestion having succeeded is
                      not itself a failure worth a non-zero exit code.
    purge-chunks      Targeted maintenance: purge pipeline_chunks/retrieval_chunks
                       for already-soft-deleted pipelines only. Safe in any
                       environment (never touches an active pipeline's data) --
                       does NOT require ENVIRONMENT=local/--force. Independent
                       of `reset`; run it on its own for routine cleanup
                       without a full environment wipe.

Corrected 07-Aug-2026 (architecture split, post-live-verification): `reset`
used to also seed a demo pipeline as its own Phase 11. Live verification
found and fixed 3 real reliability bugs in the combined flow first (Windows
process-launch crash, duplicate backend/frontend processes on re-run, a
pipeline-name collision with the app's own startup auto-seed) -- see git
history for the individual fixes. Once `reset` itself was proven reliable
(two consecutive `reset --yes` runs: clean DB/Storage wipe both times, zero
duplicate processes, existing healthy services correctly reused), seeding
was split out into its own `seed-demo` subcommand so `reset` has one job
(clean environment) and `seed-demo` has a different one (demo-ready
environment) -- matching how they're actually used: `reset` before every
MVP validation cycle, `seed-demo` only before a demo.

What `reset` does, in order (always the full sequence -- no partial/light mode):
    1. Report which AutoRAG-related ports are currently in use (informational
       only -- this script never kills an arbitrary process; stop anything
       listed yourself first if you want a truly clean Phase 1).
    2. Stop and remove every local Docker container.
    3. Prune unused Docker networks/volumes (skipped with --skip-docker-prune).
    4. Full "docker system prune" -- opt-in only, via --full-docker-reset.
    5. Report the tracked verification/ subfolders that must never be
       touched (corpus/, golden_datasets/, releases/) -- informational only,
       this script does not delete local files.
    6. Wipe Supabase runtime data (pipelines, documents, chunks, evaluation
       runs, golden datasets, deployments, ...) while preserving
       audit_log/users/organizations/alembic_version. DRY RUN by default --
       pass --yes to actually delete. This project's Supabase instance is
       shared across every tester (see verification/qa/MVP_VALIDATION_TASK.md's
       Launch Modes section), so this step requires an explicit --yes.
    7. Delete every orphaned file from the Supabase Storage "documents"
       bucket. Same --yes gate as Phase 6.
    8. Restart the local stack: `docker compose -f docker-compose.dev.yml
       up -d` for Redis/Prometheus/Grafana/MLflow, then launch the backend
       and frontend dev servers -- but only if they aren't already running
       AND healthy (corrected 07-Aug-2026, live-discovered: used to launch
       blindly every run, spawning duplicate processes that fought over the
       same port). Windows: each in its own new console window; other
       platforms: the exact commands are printed instead.
    9. Poll the backend's AND frontend's real readiness endpoints every 2s,
       concurrently, until both succeed or --health-wait-seconds elapses
       (default 150s), then report Prometheus/Grafana/MLflow status too.
       Corrected 07-Aug-2026, live-discovered: a fixed sleep before this
       could report "ready" against a backend that was still cold-starting,
       since ML/DB-pool startup time genuinely varies run to run (measured
       range this session: ~4s when reused, ~85-97s on a genuinely cold boot).
    10. Re-query Supabase to confirm a clean slate: every runtime table at 0
        except the preserved ones.

"Clean for testing" does not mean "empty database". A correct clean slate has
every RUNTIME_TABLES_DELETE_ORDER table at 0, while PRESERVE_TABLES stay
deliberately non-zero:
    - audit_log > 0 -- INSERT-ONLY compliance history (CLAUDE.md Sec 10),
      never touched by any reset.
    - users/organizations > 0 -- auth/tenancy state, not test data; this
      Supabase project is shared across every tester.
    - alembic_version = 1 -- the applied schema migration marker.
Once you run the manual test flow (Phase 12) or `seed-demo`, the runtime
tables above will populate with real numbers reflecting what you actually
did -- this script never asserts or expects a specific count in advance.

Usage (run from autorag-server/, since this imports app.core.*):
    # Safe by default: reports what Phase 6/7 WOULD delete, deletes nothing.
    cd autorag-server && uv run python ../scripts/project_reset.py

    # Actually wipe Supabase runtime data + Storage and restart everything.
    cd autorag-server && uv run python ../scripts/project_reset.py --yes

    # Skip Docker teardown/restart entirely (e.g. Docker Desktop not running).
    cd autorag-server && uv run python ../scripts/project_reset.py --yes --skip-docker --skip-restart

    # Full destructive Docker reset (removes images/build cache too).
    cd autorag-server && uv run python ../scripts/project_reset.py --yes --full-docker-reset

    # Prepare a demo-ready environment (run reset --yes first for a clean slate).
    cd autorag-server && uv run python ../scripts/project_reset.py seed-demo

    # Targeted maintenance instead of a full reset: purge chunks for
    # already-soft-deleted pipelines only (safe in any environment).
    cd autorag-server && uv run python ../scripts/project_reset.py purge-chunks --dry-run
    cd autorag-server && uv run python ../scripts/project_reset.py purge-chunks
    cd autorag-server && uv run python ../scripts/project_reset.py purge-chunks --organization-id <uuid>

Guardrails:
    - `reset` and `seed-demo` both refuse to run unless ENVIRONMENT=local,
      or --force is passed.
    - Phase 6/7 (the only genuinely destructive, Supabase-affecting steps)
      require --yes; without it, they run in dry-run/report-only mode.
    - `purge-chunks` has no environment restriction -- it only ever touches
      already-soft-deleted pipelines' orphaned chunk rows, never active data.
"""

from __future__ import annotations

import argparse
import asyncio
import logging
import shutil
import socket
import subprocess
import sys
import time
import uuid
from pathlib import Path
from typing import Any, cast

# Bootstrap sys.path so `from app.core...` resolves regardless of cwd.
# Corrected 07-Aug-2026: `python ../scripts/project_reset.py` puts THIS
# script's own directory (scripts/) on sys.path[0], never the caller's cwd --
# so the documented `cd autorag-server && uv run python ../scripts/...`
# invocation always raised ModuleNotFoundError: No module named 'app' before
# this fix, regardless of cwd. Verified live.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "autorag-server"))

import httpx  # noqa: E402
from sqlalchemy import text  # noqa: E402
from sqlalchemy.engine import CursorResult  # noqa: E402

from app.core.config import settings  # noqa: E402
from app.core.database import AsyncSessionLocal, engine  # noqa: E402
from app.services.pipeline_cleanup_service import PipelineCleanupService  # noqa: E402

# app/core/database.py sets echo=True for every local-environment connection
# (useful while developing the app itself) -- this script is a CLI report
# tool, not the app, so keep its own output readable by silencing SQL echo.
logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)

# ---------------------------------------------------------------------------
# Constants -- kept in one place so the script stays easy to keep in sync
# with the guide it automates.
# ---------------------------------------------------------------------------

# Phase 1: ports the guide asks you to verify are free before starting.
PORTS_TO_CHECK: dict[int, str] = {
    3000: "Frontend (Next.js)",
    8000: "Backend (FastAPI)",
    6379: "Redis",
    9090: "Prometheus",
    3001: "Grafana",
    5000: "MLflow",
}

# Phase 5: tracked verification/ assets that must never be treated as
# throwaway runtime state (test fixtures, golden datasets, UAT reports).
PROTECTED_VERIFICATION_DIRS = (
    "verification/corpus",
    "verification/golden_datasets",
    "verification/releases",
)

# Phase 6: every runtime table the Reset Guide's "Reset Authorization"
# section lists, in child-to-parent order so foreign-key constraints never
# block a DELETE (no reliance on ON DELETE CASCADE being present on every
# relationship -- explicit order is safer to reason about and to keep this
# script correct if a future migration changes a cascade rule).
RUNTIME_TABLES_DELETE_ORDER: list[str] = [
    "retrieval_chunks",
    "pipeline_chunks",
    "agent_metrics",
    "batch_evaluations",
    "batch_runs",
    "golden_questions",
    "evaluation_dataset_versions",
    "evaluation_configs",
    "experiment_runs",
    "deployments",
    "documents",
    "evaluation_runs",
    "pipeline_versions",
    "evaluation_datasets",
    "pipelines",
]

# Phase 6: must survive every reset, no exceptions -- audit_log is
# INSERT-ONLY governance (CLAUDE.md Sec 10, rules/30-database-postgres.md,
# ai-guardrails.md Rule 6/14); users/organizations/alembic_version are
# auth/tenancy/schema state, never runtime test data.
PRESERVE_TABLES: list[str] = ["audit_log", "users", "organizations", "alembic_version"]

# Phase 7: the one real Supabase Storage bucket this project uploads to
# (see app/graph/nodes/ingestion.py's _STORAGE_BUCKET).
STORAGE_BUCKET = "documents"

REPO_ROOT = Path(__file__).resolve().parents[1]  # scripts/project_reset.py -> repo root

# Phase 8/9: backend/frontend readiness -- corrected 07-Aug-2026, both
# live-discovered bugs. BACKEND_READY_URL checks real dependencies (DB +
# Redis), not just process-alive, so it doubles as the "is it already
# running AND actually healthy" check Phase 8 needs before deciding whether
# to launch a new instance.
BACKEND_READY_URL = "http://localhost:8000/api/v1/health"
FRONTEND_URL = "http://localhost:3000"
BACKEND_READY_POLL_INTERVAL_S = 2.0

# seed-demo: seed-via-live-API config (merged from seed_demo.py, 07-Aug-2026;
# split into its own subcommand from `reset`'s former Phase 11 the same day).
API_BASE_URL = "http://localhost:8000"
DEMO_ORGANIZATION_ID = "00000000-0000-0000-0000-000000000001"
DEMO_PIPELINE_NAME = "Ardenmoor Demo Pipeline"
DEMO_PDF_PATH = REPO_ROOT / "verification" / "artifacts" / "Ardenmoor_Annual_Report_FY2025.pdf"
DEMO_QUERY = "Where is Ardenmoor headquartered?"
DEMO_POLL_INTERVAL_S = 3
DEMO_MAX_POLLS = 100  # ~5 minutes, matches RunEvaluationPanel.tsx's client-side cap


def _print_header(title: str) -> None:
    print(f"\n{'=' * 70}\n{title}\n{'=' * 70}")


# ---------------------------------------------------------------------------
# Phase 1 -- Stop All Local Processes (report only, never kills a process)
# ---------------------------------------------------------------------------


def phase_1_check_local_ports() -> None:
    _print_header("Phase 1 -- Local Process / Port Check")
    any_in_use = False
    for port, label in PORTS_TO_CHECK.items():
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(0.5)
            in_use = sock.connect_ex(("127.0.0.1", port)) == 0
        status = "[IN USE]" if in_use else "[FREE]"
        print(f"  {status} :{port} -- {label}")
        any_in_use = any_in_use or in_use

    if any_in_use:
        print(
            "[INFO] One or more ports are in use. This script does not kill "
            "arbitrary processes -- stop anything you don't expect running "
            "on these ports yourself before continuing, per the guide."
        )
    else:
        print("[OK] No AutoRAG-related ports are currently in use.")


# ---------------------------------------------------------------------------
# Phases 2-4 -- Docker container / network / volume cleanup
# ---------------------------------------------------------------------------


def _docker(args: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["docker", *args], capture_output=True, text=True, check=False)


def phase_2_stop_and_remove_containers() -> None:
    _print_header("Phase 2 -- Stop and Remove All Docker Containers")

    running = _docker(["ps", "-q"]).stdout.split()
    if running:
        _docker(["stop", *running])
        print(f"[DONE] Stopped {len(running)} running container(s).")
    else:
        print("[SKIP] No running containers to stop.")

    all_containers = _docker(["ps", "-aq"]).stdout.split()
    if all_containers:
        _docker(["rm", *all_containers])
        print(f"[DONE] Removed {len(all_containers)} container(s).")
    else:
        print("[SKIP] No containers to remove.")

    remaining = _docker(["ps", "-aq"]).stdout.split()
    print("[OK] No containers remain." if not remaining else f"[WARN] {len(remaining)} container(s) still present.")


def phase_3_prune_networks_and_volumes(skip: bool) -> None:
    _print_header("Phase 3 -- Optional Docker Cleanup (networks/volumes)")
    if skip:
        print("[SKIP] --skip-docker-prune passed.")
        return
    _docker(["network", "prune", "-f"])
    _docker(["volume", "prune", "-f"])
    print("[DONE] Pruned unused Docker networks and volumes.")
    print("[INFO] Images were not touched -- pass --full-docker-reset for that.")


def phase_4_full_docker_reset(enabled: bool) -> None:
    _print_header("Phase 4 -- Full Docker Reset (optional, destructive)")
    if not enabled:
        print("[SKIP] Not requested (pass --full-docker-reset to run this).")
        return
    _docker(["system", "prune", "-a", "--volumes", "-f"])
    print("[DONE] Removed containers, networks, unused images, build cache, and unused volumes.")


# ---------------------------------------------------------------------------
# Phase 5 -- Local Runtime Cleanup (informational -- no fixed cache paths
# are tracked in this project, so nothing is deleted automatically here)
# ---------------------------------------------------------------------------


def phase_5_local_runtime_cleanup_notice() -> None:
    _print_header("Phase 5 -- Local Runtime Cleanup")
    print(
        "[INFO] This project has no fixed local cache/log directory to "
        "sweep automatically. If your own working copy has accumulated "
        "temporary evaluation artifacts, logs, or generated reports "
        "outside version control, remove them by hand."
    )
    print("[INFO] Never delete these tracked directories:")
    for rel_dir in PROTECTED_VERIFICATION_DIRS:
        print(f"    - {rel_dir}/")


# ---------------------------------------------------------------------------
# Phase 6 -- Supabase runtime-data wipe
# ---------------------------------------------------------------------------


async def _row_counts(tables: list[str]) -> dict[str, int]:
    counts: dict[str, int] = {}
    async with engine.connect() as conn:
        for table in tables:
            result = await conn.execute(text(f"SELECT count(*) FROM {table}"))  # noqa: S608 -- fixed table list, not user input
            counts[table] = result.scalar_one()
    return counts


async def phase_6_supabase_cleanup(dry_run: bool) -> None:
    _print_header("Phase 6 -- Supabase Cleanup")

    before = await _row_counts(RUNTIME_TABLES_DELETE_ORDER + PRESERVE_TABLES)
    print("[INFO] Current row counts:")
    for table, count in before.items():
        tag = "(preserved)" if table in PRESERVE_TABLES else ""
        print(f"    {table}: {count} {tag}")

    if dry_run:
        print(
            "\n[DRY-RUN] Nothing deleted. Re-run with --yes to actually wipe "
            "the runtime tables above (audit_log/users/organizations/"
            "alembic_version are never touched, with or without --yes)."
        )
        return

    print("\n[INFO] Deleting runtime tables (child-to-parent order)...")
    async with AsyncSessionLocal() as session:
        for table in RUNTIME_TABLES_DELETE_ORDER:
            result = cast(
                "CursorResult[Any]",
                await session.execute(text(f"DELETE FROM {table}")),  # noqa: S608 -- fixed table list, not user input
            )
            print(f"    {table}: deleted {result.rowcount}")
        await session.commit()

    after = await _row_counts(RUNTIME_TABLES_DELETE_ORDER + PRESERVE_TABLES)
    print("\n[INFO] Verification:")
    mismatches = 0
    for table, count in after.items():
        if table in PRESERVE_TABLES:
            ok = count == before[table]
            print(f"    {table}: {count} (expected unchanged) [{'OK' if ok else 'MISMATCH'}]")
        else:
            ok = count == 0
            print(f"    {table}: {count} (expected 0) [{'OK' if ok else 'MISMATCH'}]")
        mismatches += 0 if ok else 1

    print("[DONE] Supabase runtime data wiped." if mismatches == 0 else f"[WARN] {mismatches} table(s) did not match expectations.")


# ---------------------------------------------------------------------------
# Phase 7 -- Supabase Storage cleanup
# ---------------------------------------------------------------------------


async def _list_storage_files(client: httpx.AsyncClient, base_url: str, headers: dict[str, str]) -> list[str]:
    """Recursively walk the Storage bucket and return every real file path
    (Supabase's list API returns folders as entries with id=None)."""
    files: list[str] = []

    async def walk(prefix: str) -> None:
        resp = await client.post(
            f"{base_url}/storage/v1/object/list/{STORAGE_BUCKET}",
            headers=headers,
            json={"limit": 1000, "prefix": prefix},
        )
        resp.raise_for_status()
        for item in resp.json():
            name = item.get("name")
            full_path = f"{prefix}{name}" if prefix else name
            if item.get("id") is None:
                await walk(full_path + "/")
            else:
                files.append(full_path)

    await walk("")
    return files


async def phase_7_storage_cleanup(dry_run: bool) -> None:
    _print_header("Phase 7 -- Storage Cleanup")

    if not settings.supabase_url or not settings.supabase_service_role_key:
        print("[SKIP] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not configured.")
        return

    headers = {
        "Authorization": f"Bearer {settings.supabase_service_role_key}",
        "apikey": settings.supabase_service_role_key,
    }
    async with httpx.AsyncClient(timeout=30) as client:
        files = await _list_storage_files(client, settings.supabase_url.rstrip("/"), headers)
        print(f"[INFO] {len(files)} file(s) found in the '{STORAGE_BUCKET}' bucket.")

        if not files:
            print("[SKIP] Nothing to delete.")
            return
        if dry_run:
            for f in files:
                print(f"    would delete: {f}")
            print("[DRY-RUN] Nothing deleted. Re-run with --yes to delete these files.")
            return

        resp = await client.request(
            "DELETE",
            f"{settings.supabase_url.rstrip('/')}/storage/v1/object/{STORAGE_BUCKET}",
            headers=headers,
            json={"prefixes": files},
        )
        resp.raise_for_status()

        remaining = await _list_storage_files(client, settings.supabase_url.rstrip("/"), headers)
        print(f"[DONE] Deleted {len(files)} file(s). {len(remaining)} remain (expected 0).")


# ---------------------------------------------------------------------------
# Phase 8 -- Restart Services
# ---------------------------------------------------------------------------


async def _probe_healthy(url: str, *, attempts: int = 3, timeout: float = 10.0, delay: float = 1.5) -> bool:
    """Retrying health probe -- corrected 07-Aug-2026, live-discovered: a
    single 3s-timeout attempt against /api/v1/health (a real DB+Redis
    dependency check, not a trivial liveness ping) produced a false
    negative under load right after Phase 6/7's heavy DB activity, which
    made Phase 8 wrongly conclude the backend wasn't running and launch a
    duplicate on top of the real one (confirmed live via netstat -- two
    LISTENING processes on :8000). A single flaky attempt must never be
    trusted to justify spawning a second process, which is expensive to
    undo once it happens."""
    for attempt in range(attempts):
        try:
            async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
                resp = await client.get(url)
                if resp.status_code < 400:
                    return True
        except httpx.HTTPError:
            pass
        if attempt < attempts - 1:
            await asyncio.sleep(delay)
    return False


async def _is_backend_healthy() -> bool:
    """Is a backend already listening AND actually healthy right now? Real
    dependency check (DB + Redis) via 3 retrying attempts (see
    _probe_healthy), not just a port-open probe or a single flaky request
    -- a process merely bound to :8000 but still mid dependency-init should
    not count as "already running", or Phase 8 would wrongly skip launching
    a real one."""
    return await _probe_healthy(BACKEND_READY_URL)


async def _is_frontend_healthy() -> bool:
    """Is something already serving on :3000? Next.js dev has no dedicated
    health JSON, so any non-error HTTP response counts -- matches the same
    criterion Phase 9's own frontend check already uses."""
    return await _probe_healthy(FRONTEND_URL)


async def _launch_if_not_healthy() -> None:
    """Check-before-launch for backend and frontend independently -- shared
    by `reset`'s Phase 8 and `seed-demo`. Corrected 07-Aug-2026,
    live-discovered: this used to launch blindly every time, even when
    already running and healthy, spawning duplicate uvicorn/npm processes
    fighting over the same port."""
    backend_cmd = ["uv", "run", "uvicorn", "app.main:app", "--reload", "--port", "8000"]
    frontend_cmd = ["npm", "run", "dev"]

    targets = (
        ("Backend", backend_cmd, REPO_ROOT / "autorag-server", _is_backend_healthy),
        ("Frontend", frontend_cmd, REPO_ROOT / "autorag-client", _is_frontend_healthy),
    )
    for label, cmd, cwd, is_healthy in targets:
        if await is_healthy():
            print(f"[SKIP] {label} already running and healthy -- reusing existing process, not launching another.")
            continue

        if sys.platform != "win32":
            print(f"[INFO] Start {label} manually: (cd {cwd.name} && {' '.join(cmd)})")
            continue

        # Corrected 07-Aug-2026 (live-discovered): bare Popen(["npm", ...]) /
        # Popen(["uv", ...]) raised WinError 2 ("cannot find the file
        # specified") on every real Windows run -- subprocess.Popen does not
        # resolve PATHEXT shims (npm.CMD in particular) the way a shell does,
        # unlike POSIX exec. shutil.which() performs the same PATHEXT-aware
        # lookup a shell would and gives Popen a real, launchable path.
        resolved = shutil.which(cmd[0])
        if resolved is None:
            print(f"[WARN] Could not resolve '{cmd[0]}' on PATH -- start {label} manually: (cd {cwd.name} && {' '.join(cmd)})")
            continue
        try:
            subprocess.Popen(
                [resolved, *cmd[1:]],
                cwd=cwd,
                creationflags=subprocess.CREATE_NEW_CONSOLE,
            )
            print(f"[DONE] {label} launched in its own console window.")
        except OSError as exc:
            print(f"[WARN] Failed to launch {label} ({exc}) -- start it manually: (cd {cwd.name} && {' '.join(cmd)})")


async def phase_8_restart_services(skip: bool) -> None:
    _print_header("Phase 8 -- Restart Services")
    if skip:
        print("[SKIP] --skip-restart passed.")
        return

    compose_file = REPO_ROOT / "docker-compose.dev.yml"
    print("[INFO] Starting infra (Redis + Prometheus + Grafana + MLflow)...")
    result = subprocess.run(
        ["docker", "compose", "-f", str(compose_file), "up", "-d"],
        cwd=REPO_ROOT,
        check=False,
    )
    if result.returncode != 0:
        print("[WARN] docker compose up -d exited non-zero -- check Docker Desktop is running.")
    else:
        print("[DONE] Infra containers started.")

    await _launch_if_not_healthy()


# ---------------------------------------------------------------------------
# Phase 9 -- Health Verification
# ---------------------------------------------------------------------------


async def _wait_for_backend_ready(timeout_seconds: int) -> bool:
    """Poll the backend's real readiness endpoint (DB + Redis dependency
    checks, not just process-alive) until it succeeds or timeout_seconds
    elapses. Replaces a fixed sleep -- corrected 07-Aug-2026, live-discovered:
    a cold `uvicorn --reload` start (ML libraries, DB pool, dependency
    checks) can genuinely take longer than a fixed 20s guess, and Phase 11
    (demo seeding) must never fire against a backend that isn't actually
    ready yet."""
    deadline = time.monotonic() + timeout_seconds
    async with httpx.AsyncClient(timeout=5) as client:
        while time.monotonic() < deadline:
            try:
                resp = await client.get(BACKEND_READY_URL)
                if resp.status_code < 400:
                    return True
            except httpx.HTTPError:
                pass
            await asyncio.sleep(BACKEND_READY_POLL_INTERVAL_S)
    return False


async def _wait_for_frontend_ready(timeout_seconds: int) -> bool:
    """Same polling pattern as _wait_for_backend_ready, for the frontend."""
    deadline = time.monotonic() + timeout_seconds
    async with httpx.AsyncClient(timeout=5, follow_redirects=True) as client:
        while time.monotonic() < deadline:
            try:
                resp = await client.get(FRONTEND_URL)
                if resp.status_code < 400:
                    return True
            except httpx.HTTPError:
                pass
            await asyncio.sleep(BACKEND_READY_POLL_INTERVAL_S)
    return False


async def phase_9_health_verification(ready_timeout_seconds: int) -> bool:
    """Returns True once the backend is confirmed ready, False on timeout.
    The return value gates Phase 11 -- demo seeding must not fire against a
    backend that never became ready."""
    _print_header("Phase 9 -- Health Verification")
    print(
        f"[INFO] Polling {BACKEND_READY_URL} and {FRONTEND_URL} every "
        f"{BACKEND_READY_POLL_INTERVAL_S}s (up to {ready_timeout_seconds}s each, concurrently) "
        "until both are ready..."
    )
    start = time.monotonic()
    backend_ready, frontend_ready = await asyncio.gather(
        _wait_for_backend_ready(ready_timeout_seconds),
        _wait_for_frontend_ready(ready_timeout_seconds),
    )
    elapsed = time.monotonic() - start
    print(f"    {'[OK]' if backend_ready else '[FAIL]'} Backend {'ready' if backend_ready else 'not ready'} after {elapsed:.1f}s.")
    print(f"    {'[OK]' if frontend_ready else '[FAIL]'} Frontend {'ready' if frontend_ready else 'not ready'} after {elapsed:.1f}s.")

    checks = {
        "Backend /health": "http://localhost:8000/health",
        "Backend /api/v1/health": BACKEND_READY_URL,
        "Frontend": FRONTEND_URL,
        "Prometheus": "http://localhost:9090/-/healthy",
        "Grafana": "http://localhost:3001",
        "MLflow": "http://localhost:5000",
    }
    async with httpx.AsyncClient(timeout=5, follow_redirects=True) as client:
        for label, url in checks.items():
            try:
                resp = await client.get(url)
                status = "[OK]" if resp.status_code < 400 else "[FAIL]"
                print(f"    {status} {label}: HTTP {resp.status_code}")
            except httpx.HTTPError as exc:
                print(f"    [FAIL] {label}: {exc}")

    return backend_ready


# ---------------------------------------------------------------------------
# Phase 10 -- Database Verification
# ---------------------------------------------------------------------------


async def phase_10_verify_clean_state() -> None:
    _print_header("Phase 10 -- Database Verification")
    counts = await _row_counts(RUNTIME_TABLES_DELETE_ORDER + PRESERVE_TABLES)
    for table, count in counts.items():
        print(f"    {table}: {count}")


# ---------------------------------------------------------------------------
# seed-demo -- prepare a demo-ready environment via the live API
# (merged from seed_demo.py, 07-Aug-2026; split out from `reset`'s former
# Phase 11 into its own subcommand the same day -- see module docstring)
# ---------------------------------------------------------------------------


def _demo_headers() -> dict[str, str]:
    return {
        "X-Trace-ID": str(uuid.uuid4()),
        "X-Organization-ID": DEMO_ORGANIZATION_ID,
    }


async def _get_or_create_demo_pipeline(client: httpx.AsyncClient) -> str:
    """Create the demo pipeline, or reuse it if one already exists with this
    exact name. Corrected 07-Aug-2026, live-discovered: every fresh backend
    start (app/main.py) auto-seeds a pipeline named exactly "Local Demo
    Pipeline" -- a *different* name than DEMO_PIPELINE_NAME here, chosen
    specifically to avoid this collision, but the same real,
    intentional uq_pipelines_org_name constraint (PipelineNameExistsError,
    app/routes/pipelines.py) still applies on any second `seed-demo` run
    against a pipeline seed-demo itself already created. That route returns
    HTTP 200 with {"status":"error","data":null,...} rather than raising, so
    a naive `resp.json()["data"]["id"]` would crash with "'NoneType' object
    is not subscriptable" on every second run. Detected explicitly here and
    the existing pipeline is looked up and reused instead."""
    resp = await client.post(
        "/api/v1/pipelines",
        headers=_demo_headers(),
        json={"name": DEMO_PIPELINE_NAME, "chunk_strategy": "semantic"},
    )
    resp.raise_for_status()
    body = resp.json()

    if body.get("status") == "error":
        error_code = (body.get("error") or {}).get("code")
        if error_code != "PIPELINE_NAME_EXISTS":
            raise RuntimeError(f"Failed to create demo pipeline: {body.get('error')}")
        list_resp = await client.get("/api/v1/pipelines", headers=_demo_headers(), params={"limit": 50})
        list_resp.raise_for_status()
        pipelines = list_resp.json()["data"]["pipelines"]
        match = next((p for p in pipelines if p["name"] == DEMO_PIPELINE_NAME), None)
        if match is None:
            raise RuntimeError("PIPELINE_NAME_EXISTS but no matching pipeline found via list -- inconsistent state.")
        return str(match["id"])

    return str(body["data"]["id"])


async def _seed_demo_pipeline() -> None:
    """Create/reuse the demo pipeline, upload the Ardenmoor fixture, run a
    real evaluation, and wait for it to complete. If evaluation fails or
    times out, that's reported clearly and this function returns normally
    (does not raise) -- per the `seed-demo` contract: a runtime dependency
    failure (e.g. LLM provider quota) during the LAST step should not be
    treated the same as this command itself failing, since pipeline
    creation and document ingestion already succeeded by that point."""
    if not DEMO_PDF_PATH.exists():
        print(f"[ERROR] Demo fixture not found: {DEMO_PDF_PATH}")
        return

    async with httpx.AsyncClient(base_url=API_BASE_URL, timeout=60.0) as client:
        print("[1/3] Creating (or reusing) demo pipeline...")
        pipeline_id = await _get_or_create_demo_pipeline(client)
        print(f"      Pipeline ready: {pipeline_id}")

        print(f"[2/3] Uploading demo document ({DEMO_PDF_PATH.name})...")
        with DEMO_PDF_PATH.open("rb") as f:
            files = {"files": (DEMO_PDF_PATH.name, f, "application/pdf")}
            resp = await client.post(
                f"/api/v1/ingest?pipeline_id={pipeline_id}",
                headers=_demo_headers(),
                files=files,
            )
        resp.raise_for_status()
        print("      Document ingested.")

        print("[3/3] Running evaluation...")
        resp = await client.post(
            "/api/v1/evaluate",
            headers=_demo_headers(),
            json={"pipeline_id": pipeline_id, "query": DEMO_QUERY},
        )
        resp.raise_for_status()
        job = resp.json()["data"]
        run_id, job_id = job["run_id"], job["job_id"]

        status = "unknown"
        for _attempt in range(DEMO_MAX_POLLS):
            resp = await client.get(f"/api/v1/jobs/{job_id}", headers=_demo_headers())
            resp.raise_for_status()
            status = resp.json()["data"]["status"]
            if status in ("completed", "blocked", "pending_approval"):
                break
            if status == "failed":
                print(
                    "[ERROR] Evaluation failed -- pipeline created and document ingested "
                    "successfully, but evaluation did not complete (check the backend log "
                    "for the real cause, e.g. an LLM provider quota/rate-limit issue -- a "
                    "runtime dependency problem, not a defect in this script)."
                )
                return
            time.sleep(DEMO_POLL_INTERVAL_S)
        else:
            print("[ERROR] Evaluation timed out after 5 minutes.")
            return

        resp = await client.get(f"/api/v1/score/{run_id}", headers=_demo_headers())
        resp.raise_for_status()
        score = resp.json()["data"]

    print("\n[DONE] Demo pipeline seeded:")
    print(f"  Pipeline ID:    {pipeline_id}")
    print(f"  Unified Score:  {score.get('unified_score')}")
    print(f"  Status:         {status}")


async def run_seed_demo(args: argparse.Namespace) -> None:
    """Ensure infra + backend + frontend are up (reusing already-healthy
    instances, same logic `reset`'s Phase 8/9 use), then seed the demo
    pipeline. Standalone -- does not wipe any existing data first; run
    `reset --yes` beforehand for a guaranteed-clean slate underneath it."""
    _print_header("seed-demo -- Prepare Demo-Ready Environment")

    compose_file = REPO_ROOT / "docker-compose.dev.yml"
    print("[INFO] Ensuring infra is up (Redis + Prometheus + Grafana + MLflow)...")
    result = subprocess.run(
        ["docker", "compose", "-f", str(compose_file), "up", "-d"],
        cwd=REPO_ROOT,
        check=False,
    )
    if result.returncode != 0:
        print("[WARN] docker compose up -d exited non-zero -- check Docker Desktop is running.")

    await _launch_if_not_healthy()

    print(f"[INFO] Waiting for the backend to be ready (up to {args.health_wait_seconds}s)...")
    backend_ready = await _wait_for_backend_ready(args.health_wait_seconds)
    if not backend_ready:
        print(f"[ERROR] Backend never became ready within {args.health_wait_seconds}s -- cannot seed. Check the backend's console window for errors.")
        return
    print("[OK] Backend ready.")

    await _seed_demo_pipeline()


# ---------------------------------------------------------------------------
# Phase 12 -- Manual MVP Demo Flow (not automated)
# ---------------------------------------------------------------------------


def phase_12_print_manual_demo_flow() -> None:
    _print_header("Phase 12 -- Manual MVP Demo Flow (not automated)")
    steps = [
        "Login", "Configurator", "Verify clean pipeline", "Upload "
        "verification/corpus/research_education/attention-is-all-you-need.pdf",
        "Wait for ingestion", "Retrieval", "Evaluation", "Batch Evaluation",
        "Observer", "Diagnoser", "Improver", "Experiments", "Deployment",
        "Audit Log",
    ]
    for i, step in enumerate(steps, start=1):
        print(f"    {i}. {step}")


# ---------------------------------------------------------------------------
# purge-chunks subcommand -- merged from cleanup_deleted_pipeline_chunks.py
# (07-Aug-2026). Independent of the `reset` phases above: targeted
# maintenance for already-soft-deleted pipelines only, safe in any
# environment.
# ---------------------------------------------------------------------------


async def run_purge_chunks(organization_id: uuid.UUID | None, dry_run: bool) -> None:
    async with AsyncSessionLocal() as db:
        service = PipelineCleanupService(db)
        summary = await service.purge_deleted_pipelines(
            organization_id=organization_id,
            dry_run=dry_run,
        )

    if summary.pipelines_processed == 0:
        print("[INFO] No soft-deleted pipelines found. Nothing to purge.")
        return

    label = "[DRY-RUN]" if dry_run else "[DONE]"
    for r in summary.results:
        print(
            f"{label} {r.pipeline_name} ({r.pipeline_id}): "
            f"vector_rows={r.vector_rows_deleted} metadata_rows={r.metadata_rows_deleted}"
        )
    print(
        f"{label} {summary.pipelines_processed} pipeline(s) processed -- "
        f"{summary.total_vector_rows_deleted} vector row(s), "
        f"{summary.total_metadata_rows_deleted} metadata row(s)"
        + (" would be deleted." if dry_run else " deleted.")
    )


# ---------------------------------------------------------------------------
# Orchestration
# ---------------------------------------------------------------------------


async def run_reset(args: argparse.Namespace) -> None:
    phase_1_check_local_ports()

    if not args.skip_docker:
        phase_2_stop_and_remove_containers()
        phase_3_prune_networks_and_volumes(args.skip_docker_prune)
        phase_4_full_docker_reset(args.full_docker_reset)
    else:
        _print_header("Phases 2-4 -- Docker Cleanup")
        print("[SKIP] --skip-docker passed.")

    phase_5_local_runtime_cleanup_notice()

    await phase_6_supabase_cleanup(dry_run=not args.yes)
    await phase_7_storage_cleanup(dry_run=not args.yes)

    if not args.yes:
        print(
            "\n[INFO] Phase 6/7 ran in dry-run mode. Re-run with --yes to "
            "actually delete Supabase runtime data and Storage files."
        )

    await phase_8_restart_services(args.skip_restart)
    if not args.skip_restart:
        await phase_9_health_verification(args.health_wait_seconds)
        await phase_10_verify_clean_state()

    phase_12_print_manual_demo_flow()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    subparsers = parser.add_subparsers(dest="command")

    reset_parser = subparsers.add_parser("reset", help="Clean environment ONLY -- no demo seeding (default). See `seed-demo` for that.")
    reset_parser.add_argument("--yes", action="store_true", help="Actually delete Supabase runtime data + Storage files (default: dry-run/report only).")
    reset_parser.add_argument("--force", action="store_true", help="Allow running outside ENVIRONMENT=local.")
    reset_parser.add_argument("--skip-docker", action="store_true", help="Skip Phases 2-4 (Docker container/network/volume cleanup).")
    reset_parser.add_argument("--skip-docker-prune", action="store_true", help="Skip Phase 3's network/volume prune.")
    reset_parser.add_argument("--full-docker-reset", action="store_true", help="Also run Phase 4 (docker system prune -a --volumes -f). Destructive.")
    reset_parser.add_argument("--skip-restart", action="store_true", help="Skip Phase 8 (restarting infra/backend/frontend) and Phase 9-10 (health/DB verification).")
    reset_parser.add_argument("--health-wait-seconds", type=int, default=150, help="Max seconds Phase 9 polls the backend/frontend's real readiness endpoints before giving up (default: 150; polls every 2s, returns as soon as ready).")

    seed_parser = subparsers.add_parser("seed-demo", help="Prepare a demo-ready environment: create/reuse a pipeline, upload Ardenmoor, run evaluation. Does not wipe anything first.")
    seed_parser.add_argument("--force", action="store_true", help="Allow running outside ENVIRONMENT=local.")
    seed_parser.add_argument("--health-wait-seconds", type=int, default=150, help="Max seconds to wait for the backend to be ready before giving up (default: 150).")

    purge_parser = subparsers.add_parser("purge-chunks", help="Purge pipeline_chunks/retrieval_chunks for already-soft-deleted pipelines only. Safe in any environment.")
    purge_parser.add_argument("--organization-id", type=str, default=None, help="Restrict cleanup to one organization (default: all organizations).")
    purge_parser.add_argument("--dry-run", action="store_true", help="Report what would be deleted without deleting anything.")

    # Backward compatibility: no subcommand given -> behave as `reset` with
    # whatever flags were passed directly (matches every documented
    # pre-merge invocation, e.g. `project_reset.py --yes`).
    argv = sys.argv[1:]
    if not argv or argv[0] not in ("reset", "seed-demo", "purge-chunks", "-h", "--help"):
        argv = ["reset", *argv]
    args = parser.parse_args(argv)

    if args.command == "purge-chunks":
        org_id = uuid.UUID(args.organization_id) if args.organization_id else None
        asyncio.run(run_purge_chunks(org_id, args.dry_run))
        return

    if not settings.is_local and not args.force:
        print(f"[ERROR] Refusing to run against ENVIRONMENT={settings.environment!r}. Pass --force to override.")
        sys.exit(1)

    if args.command == "seed-demo":
        asyncio.run(run_seed_demo(args))
        return

    asyncio.run(run_reset(args))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # noqa: BLE001 -- top-level CLI error boundary
        print(f"[ERROR] {exc}")
        sys.exit(1)
