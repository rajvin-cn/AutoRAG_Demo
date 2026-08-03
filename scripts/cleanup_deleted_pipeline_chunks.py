"""Purge pipeline_chunks + retrieval_chunks rows for already-soft-deleted
pipelines (I-4, 03-Aug-2026).

PipelineRepository.soft_delete() only sets deleted_at -- it never touches a
pipeline's rows in the shared pipeline_chunks vector table or the
retrieval_chunks metadata table, by design (a separate cleanup job was
always the intended second step). This script is that job. Safe to run
repeatedly: a pipeline whose chunks were already purged simply deletes 0
rows on a re-run.

Usage (run from autorag-server/, since this imports app.core.*):
    cd autorag-server && uv run python ../scripts/cleanup_deleted_pipeline_chunks.py --dry-run
    cd autorag-server && uv run python ../scripts/cleanup_deleted_pipeline_chunks.py
    cd autorag-server && uv run python ../scripts/cleanup_deleted_pipeline_chunks.py --organization-id <uuid>
"""

from __future__ import annotations

import argparse
import asyncio
import sys
import uuid

from app.core.database import AsyncSessionLocal
from app.services.pipeline_cleanup_service import PipelineCleanupService


async def _run(organization_id: uuid.UUID | None, dry_run: bool) -> None:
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


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--organization-id",
        type=str,
        default=None,
        help="Restrict cleanup to one organization (default: all organizations).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Report what would be deleted without deleting anything.",
    )
    args = parser.parse_args()

    org_id = uuid.UUID(args.organization_id) if args.organization_id else None
    asyncio.run(_run(org_id, args.dry_run))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # noqa: BLE001 -- top-level CLI error boundary
        print(f"[ERROR] {exc}")
        sys.exit(1)
