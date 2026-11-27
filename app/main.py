import logging
from dataclasses import asdict
from app.api_support import make_support_router
from app.api_limits import WearableUploadLimit
from app.agent.support_context import prepare_support
from contextlib import asynccontextmanager
from typing import Annotated
from uuid import UUID

from fastapi import Depends, FastAPI, Query, Request, Response
from fastapi.responses import JSONResponse

from app.agent.errors import RuntimeFailure
from app.agent.context import build_context
from app.schemas.context import ContextManifest
from app.agent.orchestrator import AgentOrchestrator
from app.config.logging import configure_logging
from app.config.settings import get_settings
from app.llm.client import ChatModel, get_chat_model
from app.llm.errors import LLMError
from app.llm.prompts import PROMPT_VERSION
from app.psychology.prompts import PROMPT_VERSION as PSYCHOLOGY_PROMPT_VERSION
from app.schemas.draft import (
    ConfirmDraftRequest, CreateDraftRequest, Draft,
    EditDraftRequest, RejectDraftRequest,
)
from app.services.draft_service import DraftService
from app.schemas.archive import ArchiveInfo, SaveArchiveRequest
from app.services.archive_service import ArchiveService
from app.services.archive_store import DEFAULT_ARCHIVE_PATH, SQLiteArchiveStore
from app.schemas.events import RuntimeEvent
from app.schemas.message import SendMessageRequest, SendMessageResponse
from app.schemas.session import Session, SessionSummary
from app.schemas.workflow import CancelWorkflowRequest, ConfirmWorkflowRequest
from app.services.session_service import session_service
from app.audio.routes import router as audio_router
from app.audio.service import AudioService
from app.api_memory import get_memory_service, router as memory_router
from app.api_canvas import get_canvas_service, router as canvas_router
from app.calls.scheduler import CallScheduler

logger = logging.getLogger(__name__)


def get_orchestrator() -> AgentOrchestrator:
    return AgentOrchestrator(session_service, memory=get_memory_service(),
                             canvas=get_canvas_service())


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging()
    settings = get_settings()
    logger.info(
        "Agent starting | model=%s | key_configured=%s | prompt_version=%s",
        settings.deepseek_model, settings.key_configured, PSYCHOLOGY_PROMPT_VERSION if settings.psychology_enabled else PROMPT_VERSION,
    )
    app.state.call_scheduler = CallScheduler(settings)
    app.state.audio_service = AudioService(settings, scheduler=app.state.call_scheduler)
    try:
        yield
    finally:
        await app.state.audio_service.close()
        await app.state.call_scheduler.close()
        logger.info("Agent stopped")


app = FastAPI(
    title="Personal Emotional Agent",
    description="Personal Emotional Agent runtime: sessions, workflows and model calls.",
    version="0.7.0", lifespan=lifespan,
)
app.include_router(audio_router)
app.include_router(memory_router)
app.include_router(canvas_router)


app.add_middleware(WearableUploadLimit)
app.include_router(make_support_router(lambda: session_service))


app.add_middleware(WearableUploadLimit)
app.include_router(make_support_router(lambda: session_service))


@app.exception_handler(RuntimeFailure)
@app.exception_handler(LLMError)
async def handle_agent_error(request: Request, error):
    detail = (
        "Session not found" if error.code == "session_not_found"
        else {"code": error.code, "message": error.message}
    )
    payload = {"detail": detail}
    notice = getattr(error, "support_notice", None)
    if notice is not None:
        payload["support_notice"] = notice if isinstance(notice, dict) else asdict(notice)
    return JSONResponse(status_code=error.status_code, content=payload)


@app.get("/")
async def root():
    return {"message": "Welcome to Personal Emotional Agent!", "status": "running"}


@app.get("/health")
async def health_check():
    settings = get_settings()
    return {
        "status": "ok", "service": "Personal Emotional Agent",
        "llm": {
            "provider": "deepseek", "model": settings.deepseek_model,
            "key_configured": settings.key_configured,
        },
        "runtime": {
            "storage": "memory", "prompt_version": PSYCHOLOGY_PROMPT_VERSION if settings.psychology_enabled else PROMPT_VERSION,
            "psychology_enabled": settings.psychology_enabled,
            "psychology_demo_mode": settings.psychology_enabled and settings.psychology_demo_mode,
            "psychology_review_status": "unreviewed",
            "max_steps": settings.runtime_max_steps,
            "max_context_chars": settings.runtime_max_context_chars,
        },
        "modules": {
            "memory": {"enabled": settings.memory_enabled, "schema_version": "memory.v1", "status": "partial"},
            "canvas": {"enabled": settings.canvas_enabled, "schema_version": "canvas.v1",
                       "encryption": settings.canvas_encryption, "status": "m1"},
            "cards": {"enabled": False, "status": "reserved"},
            "archive": {"enabled": True, "status": "existing"},
        },
    }


@app.post("/sessions", response_model=Session, status_code=201)
async def create_session():
    return session_service.create().model_copy(deep=True)


@app.get("/runtime/calls", tags=["runtime"], summary="外部调用队列与脱敏用量记录")
async def external_call_status(request: Request):
    return request.app.state.call_scheduler.snapshot()


@app.get("/sessions", response_model=list[SessionSummary])
async def list_sessions():
    return session_service.list()


@app.get("/sessions/{session_id}", response_model=Session)
async def get_session(session_id: UUID):
    return session_service.require(session_id).session.model_copy(deep=True)


@app.post(
    "/sessions/{session_id}/messages", response_model=SendMessageResponse,
    summary="发送消息，成功后一次性保存本轮",
    description="可携带 request_id 去重；同一编号的失败结果也会被复用，重新尝试需使用新编号。",
    responses={
        409: {"description": "会话或流程状态冲突、请求编号冲突"},
        413: {"description": "超过上下文字符预算"},
        502: {"description": "模型调用或输出异常"},
        503: {"description": "模型不可用"},
        504: {"description": "模型调用超时"},
    },
)
async def send_message(
    session_id: UUID, request: SendMessageRequest,
    model: Annotated[ChatModel, Depends(get_chat_model)],
):
    return await get_orchestrator().handle_message(session_id, request, model)


@app.post("/sessions/{session_id}/end", response_model=Session)
async def end_session(session_id: UUID):
    return await get_orchestrator().end_session(session_id)


@app.delete("/sessions/{session_id}/messages", response_model=Session)
async def clear_history(session_id: UUID):
    return await get_orchestrator().clear_history(session_id)


@app.post("/sessions/{session_id}/workflow/demo", response_model=Session)
async def start_workflow_demo(session_id: UUID):
    """纯运行机制演示：结构校验后暂停，等待明确确认；不调用模型。"""
    return await get_orchestrator().start_demo(session_id)


@app.post("/sessions/{session_id}/workflow/confirm", response_model=Session)
async def confirm_workflow(session_id: UUID, request: ConfirmWorkflowRequest):
    return await get_orchestrator().confirm(
        session_id, request.run_id, request.confirmation_token
    )


@app.post("/sessions/{session_id}/workflow/cancel", response_model=Session)
async def cancel_workflow(session_id: UUID, request: CancelWorkflowRequest):
    return await get_orchestrator().cancel(session_id, request.run_id)


@app.get("/sessions/{session_id}/events", response_model=list[RuntimeEvent])
async def get_events(session_id: UUID):
    return list(session_service.require(session_id).events)

# 通用示例草稿：仅定义工程版本与确认机制。



@app.post("/sessions/{session_id}/drafts", response_model=Draft, status_code=201)
async def create_draft(session_id: UUID, request: CreateDraftRequest):
    return await DraftService(session_service).create(session_id, request)


@app.get("/sessions/{session_id}/drafts", response_model=list[Draft])
async def list_drafts(session_id: UUID):
    return DraftService(session_service).list(session_id)


@app.get("/sessions/{session_id}/drafts/{draft_id}", response_model=Draft)
async def get_draft(session_id: UUID, draft_id: UUID):
    return DraftService(session_service).get(session_id, draft_id)


@app.put("/sessions/{session_id}/drafts/{draft_id}", response_model=Draft)
async def edit_draft(session_id: UUID, draft_id: UUID, request: EditDraftRequest):
    return await DraftService(session_service).edit(session_id, draft_id, request)


@app.post("/sessions/{session_id}/drafts/{draft_id}/confirm", response_model=Draft)
async def confirm_draft(session_id: UUID, draft_id: UUID, request: ConfirmDraftRequest):
    return await DraftService(session_service).confirm(session_id, draft_id, request)


@app.post("/sessions/{session_id}/drafts/{draft_id}/reject", response_model=Draft)
async def reject_draft(session_id: UUID, draft_id: UUID, request: RejectDraftRequest):
    return await DraftService(session_service).reject(session_id, draft_id, request)


@app.get("/sessions/{session_id}/context", response_model=ContextManifest | None)
async def get_last_context(session_id: UUID):
    manifest = session_service.require(session_id).last_context
    return manifest.model_copy(deep=True) if manifest else None


@app.post("/sessions/{session_id}/context/preview", response_model=ContextManifest)
async def preview_context(session_id: UUID, request: SendMessageRequest):
    record = session_service.require(session_id)
    async with record.lock:
        if get_settings().psychology_enabled:
            return prepare_support(record, session_service, request, get_settings())[2]
        if record.support_mode:
            raise RuntimeFailure("session_mode_conflict", "心理会话不可使用普通上下文预览。")
        orchestrator = get_orchestrator()
        selection = orchestrator.memory.select(request.content)
        current_canvas = orchestrator.canvas.latest_confirmed(str(session_id))
        return build_context(
            record.session, list(record.drafts.values()), record.turn_sources,
            request.content, request.request_id, get_settings().runtime_max_context_chars,
            memories=selection.memories,
            turn_memory_sources=record.turn_memory_sources,
            valid_memory_refs=orchestrator.memory.active_references(),
            excluded_memory_ids=selection.excluded_memory_ids,
            canvas=current_canvas,
            turn_canvas_sources=record.turn_canvas_sources,
            valid_canvas_refs=orchestrator.canvas.active_references(),
        ).manifest


def get_archive_service() -> ArchiveService:
    return ArchiveService(session_service, SQLiteArchiveStore(DEFAULT_ARCHIVE_PATH))


@app.post("/sessions/{session_id}/archive", response_model=ArchiveInfo)
async def save_archive(
    session_id: UUID, request: SaveArchiveRequest,
    archives: Annotated[ArchiveService, Depends(get_archive_service)],
):
    return await archives.save(session_id, request)


@app.get("/archives", response_model=list[ArchiveInfo])
async def list_archives(archives: Annotated[ArchiveService, Depends(get_archive_service)]):
    return await archives.list()


@app.post("/archives/{archive_id}/restore", response_model=Session)
async def restore_archive(
    archive_id: UUID, archives: Annotated[ArchiveService, Depends(get_archive_service)],
):
    return await archives.restore(archive_id)


@app.delete("/archives/{archive_id}", status_code=204)
async def delete_archive(
    archive_id: UUID, archives: Annotated[ArchiveService, Depends(get_archive_service)],
    expected_version: Annotated[int, Query(ge=1)],
):
    await archives.delete(archive_id, expected_version)
    return Response(status_code=204)
