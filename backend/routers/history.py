import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import desc
from models.database import get_db, DetectionLog, User
from routers.auth import get_current_user
from datetime import datetime

router = APIRouter(prefix="/api/history", tags=["history"])


class DetectionLogResponse(BaseModel):
    id: int
    timestamp: datetime
    prediction: str
    confidence: float
    model_votes: Optional[dict] = None
    top_features: Optional[list] = None
    src_ip: str
    dst_ip: str

    class Config:
        from_attributes = True


class PaginatedHistory(BaseModel):
    items: list[DetectionLogResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("", response_model=PaginatedHistory)
def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    filter_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get paginated detection history for the current user."""
    query = db.query(DetectionLog).filter(DetectionLog.user_id == current_user.id)
    
    if filter_type:
        query = query.filter(DetectionLog.prediction == filter_type)
    
    total = query.count()
    total_pages = max(1, (total + page_size - 1) // page_size)
    
    logs = query.order_by(desc(DetectionLog.timestamp)).offset(
        (page - 1) * page_size
    ).limit(page_size).all()
    
    items = []
    for log in logs:
        items.append(DetectionLogResponse(
            id=log.id,
            timestamp=log.timestamp,
            prediction=log.prediction,
            confidence=log.confidence,
            model_votes=json.loads(log.model_votes) if log.model_votes else None,
            top_features=json.loads(log.top_features) if log.top_features else None,
            src_ip=log.src_ip,
            dst_ip=log.dst_ip
        ))
    
    return PaginatedHistory(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/{log_id}", response_model=DetectionLogResponse)
def get_log_detail(
    log_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a single detection log detail."""
    log = db.query(DetectionLog).filter(
        DetectionLog.id == log_id,
        DetectionLog.user_id == current_user.id
    ).first()
    
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    return DetectionLogResponse(
        id=log.id,
        timestamp=log.timestamp,
        prediction=log.prediction,
        confidence=log.confidence,
        model_votes=json.loads(log.model_votes) if log.model_votes else None,
        top_features=json.loads(log.top_features) if log.top_features else None,
        src_ip=log.src_ip,
        dst_ip=log.dst_ip
    )


@router.delete("/{log_id}")
def delete_log(
    log_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a detection log entry."""
    log = db.query(DetectionLog).filter(
        DetectionLog.id == log_id,
        DetectionLog.user_id == current_user.id
    ).first()
    
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    db.delete(log)
    db.commit()
    return {"message": "Log deleted successfully"}
