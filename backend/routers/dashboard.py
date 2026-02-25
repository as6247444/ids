from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from models.database import get_db, DetectionLog, User
from models.ml_model import ids_model
from routers.auth import get_current_user
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get summary statistics for the dashboard."""
    total_scans = db.query(DetectionLog).filter(
        DetectionLog.user_id == current_user.id
    ).count()
    
    threats_found = db.query(DetectionLog).filter(
        DetectionLog.user_id == current_user.id,
        DetectionLog.prediction != "normal"
    ).count()
    
    normal_count = total_scans - threats_found
    
    # Count by attack type
    type_counts = db.query(
        DetectionLog.prediction, func.count(DetectionLog.id)
    ).filter(
        DetectionLog.user_id == current_user.id
    ).group_by(DetectionLog.prediction).all()
    
    by_type = {t: c for t, c in type_counts}
    
    # Average confidence
    avg_confidence = db.query(func.avg(DetectionLog.confidence)).filter(
        DetectionLog.user_id == current_user.id
    ).scalar() or 0
    
    # Recent scans (last 24h)
    yesterday = datetime.utcnow() - timedelta(hours=24)
    recent_scans = db.query(DetectionLog).filter(
        DetectionLog.user_id == current_user.id,
        DetectionLog.timestamp >= yesterday
    ).count()
    
    return {
        "total_scans": total_scans,
        "threats_found": threats_found,
        "normal_count": normal_count,
        "threat_rate": round((threats_found / total_scans * 100), 1) if total_scans > 0 else 0,
        "by_type": by_type,
        "avg_confidence": round(avg_confidence, 1),
        "recent_scans_24h": recent_scans
    }


@router.get("/models")
def get_model_comparison():
    """Get model performance comparison data."""
    return ids_model.get_model_stats()


@router.get("/timeline")
def get_timeline(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get detection timeline data for charts."""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    logs = db.query(DetectionLog).filter(
        DetectionLog.user_id == current_user.id,
        DetectionLog.timestamp >= start_date
    ).order_by(DetectionLog.timestamp).all()
    
    # Group by date
    timeline = {}
    for log in logs:
        date_key = log.timestamp.strftime("%Y-%m-%d")
        if date_key not in timeline:
            timeline[date_key] = {"normal": 0, "dos": 0, "probe": 0, "r2l": 0, "u2r": 0}
        if log.prediction in timeline[date_key]:
            timeline[date_key][log.prediction] += 1
    
    # Fill in missing dates
    result = []
    for i in range(days):
        date = (datetime.utcnow() - timedelta(days=days - 1 - i)).strftime("%Y-%m-%d")
        data = timeline.get(date, {"normal": 0, "dos": 0, "probe": 0, "r2l": 0, "u2r": 0})
        result.append({"date": date, **data})
    
    return result


@router.get("/recent")
def get_recent_detections(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get most recent detections."""
    logs = db.query(DetectionLog).filter(
        DetectionLog.user_id == current_user.id
    ).order_by(DetectionLog.timestamp.desc()).limit(limit).all()
    
    return [
        {
            "id": log.id,
            "timestamp": log.timestamp.isoformat(),
            "prediction": log.prediction,
            "confidence": log.confidence,
            "is_threat": log.prediction != "normal",
            "src_ip": log.src_ip,
            "dst_ip": log.dst_ip
        }
        for log in logs
    ]
