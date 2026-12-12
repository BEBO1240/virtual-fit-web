from __future__ import annotations

import logging
import os
import time
import uuid
from dataclasses import dataclass
from io import BytesIO
from typing import Any

from fastapi import BackgroundTasks, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image, UnidentifiedImageError

from ai_service import AIServiceError, generate_try_on

logger = logging.getLogger(__name__)

app = FastAPI(title="VirtuFit API", description="Virtual Try-On Backend", version="1.0.0")

# In-process jobs are suitable for a single-instance MVP. Use shared storage and
# a queue before running multiple API replicas or requiring restart durability.
default_origins = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ALLOWED_ORIGINS", default_origins).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_IMAGE_SIZE = 15 * 1024 * 1024
MAX_IMAGE_PIXELS = 40_000_000
ALLOWED_CATEGORIES = {"tops", "bottoms", "one-pieces"}
JOB_TTL_SECONDS = 30 * 60

@dataclass
class TryOnJob:
    status: str
    created_at: float
    result: bytes | None = None
    content_type: str | None = None
    error: str | None = None

jobs: dict[str, TryOnJob] = {}


def prune_jobs() -> None:
    now = time.time()
    for job_id, job in list(jobs.items()):
        if now - job.created_at > JOB_TTL_SECONDS:
            jobs.pop(job_id, None)


def validate_image(image_bytes: bytes, field_name: str) -> None:
    if not image_bytes:
        raise HTTPException(status_code=400, detail=f"{field_name} must not be empty.")
    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=413, detail=f"{field_name} exceeds the 15 MB limit.")
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            if image.width * image.height > MAX_IMAGE_PIXELS:
                raise HTTPException(status_code=413, detail=f"{field_name} dimensions are too large.")
            if image.format not in {"JPEG", "PNG", "WEBP"}:
                raise HTTPException(status_code=400, detail=f"{field_name} must be JPEG, PNG, or WebP.")
            image.verify()
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(status_code=400, detail=f"{field_name} is not a valid image.")


def public_error(exc: Exception) -> str:
    message = str(exc).lower()
    if "not configured" in message:
        return "The AI worker is not configured. Contact the site administrator."
    if "timed out" in message or "timeout" in message:
        return "The AI worker timed out. Please retry."
    if "could not connect" in message or "connect" in message:
        return "The AI worker is unavailable. Please retry later."
    return "AI generation failed. Please retry later."


async def process_job(
    job_id: str,
    person_bytes: bytes,
    person_name: str,
    person_type: str,
    clothing_bytes: bytes,
    clothing_name: str,
    clothing_type: str,
    category: str,
) -> None:
    job = jobs.get(job_id)
    if not job:
        return
    job.status = "processing"
    try:
        result, content_type = await generate_try_on(
            person_image=person_bytes,
            person_filename=person_name,
            person_content_type=person_type,
            clothing_image=clothing_bytes,
            clothing_filename=clothing_name,
            clothing_content_type=clothing_type,
            category=category,
        )
        if not content_type.lower().startswith("image/") or not result:
            raise AIServiceError("The AI service returned an invalid image result.")
        job.result = result
        job.content_type = content_type
        job.status = "completed"
    except Exception as exc:
        logger.exception("Try-on job %s failed", job_id)
        job.error = public_error(exc)
        job.status = "failed"


@app.get("/")
def home() -> dict[str, str]:
    return {"message": "VirtuFit API is running", "status": "success"}


@app.get("/health")
@app.get("/api/v1/health")
def health_check() -> dict[str, str]:
    return {"status": "healthy", "service": "VirtuFit API"}


@app.post("/api/v1/try-on", status_code=202)
async def try_on(
    background_tasks: BackgroundTasks,
    person_image: UploadFile = File(...),
    clothing_image: UploadFile = File(...),
    category: str = Form("tops"),
) -> dict[str, str]:
    if person_image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Person image must be JPEG, PNG, or WebP.")
    if clothing_image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Clothing image must be JPEG, PNG, or WebP.")
    if category not in ALLOWED_CATEGORIES:
        raise HTTPException(status_code=400, detail={"message": "Unsupported clothing category.", "allowed_categories": sorted(ALLOWED_CATEGORIES)})

    person_bytes = await person_image.read(MAX_IMAGE_SIZE + 1)
    clothing_bytes = await clothing_image.read(MAX_IMAGE_SIZE + 1)
    validate_image(person_bytes, "Person image")
    validate_image(clothing_bytes, "Clothing image")

    prune_jobs()
    job_id = uuid.uuid4().hex
    jobs[job_id] = TryOnJob(status="queued", created_at=time.time())
    background_tasks.add_task(
        process_job,
        job_id,
        person_bytes,
        os.path.basename(person_image.filename or "person.jpg"),
        person_image.content_type or "image/jpeg",
        clothing_bytes,
        os.path.basename(clothing_image.filename or "clothing.jpg"),
        clothing_image.content_type or "image/jpeg",
        category,
    )
    return {"job_id": job_id}


@app.get("/api/v1/jobs/{job_id}")
def get_job(job_id: str) -> dict[str, Any]:
    prune_jobs()
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Try-on job was not found or has expired.")
    data: dict[str, Any] = {"job_id": job_id, "status": job.status}
    if job.status == "failed":
        data["error"] = job.error or "Try-on generation failed."
    return data


@app.get("/api/v1/jobs/{job_id}/result")
def get_job_result(job_id: str) -> Response:
    prune_jobs()
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Try-on job was not found or has expired.")
    if job.status != "completed" or not job.result or not job.content_type:
        raise HTTPException(status_code=409, detail="Try-on result is not ready yet.")
    return Response(content=job.result, media_type=job.content_type, headers={"Content-Disposition": 'inline; filename="virtufit-result.png"', "Cache-Control": "no-store"})
