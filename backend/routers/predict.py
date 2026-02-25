import json
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from models.database import get_db, DetectionLog, User
from models.ml_model import ids_model
from routers.auth import get_current_user

router = APIRouter(prefix="/api/predict", tags=["predict"])


class PredictRequest(BaseModel):
    duration: Optional[int] = 0
    protocol_type: Optional[str] = "tcp"
    service: Optional[str] = "http"
    flag: Optional[str] = "SF"
    src_bytes: Optional[int] = 0
    dst_bytes: Optional[int] = 0
    land: Optional[int] = 0
    wrong_fragment: Optional[int] = 0
    urgent: Optional[int] = 0
    hot: Optional[int] = 0
    num_failed_logins: Optional[int] = 0
    logged_in: Optional[int] = 0
    num_compromised: Optional[int] = 0
    root_shell: Optional[int] = 0
    su_attempted: Optional[int] = 0
    num_root: Optional[int] = 0
    num_file_creations: Optional[int] = 0
    num_shells: Optional[int] = 0
    num_access_files: Optional[int] = 0
    num_outbound_cmds: Optional[int] = 0
    is_host_login: Optional[int] = 0
    is_guest_login: Optional[int] = 0
    count: Optional[int] = 0
    srv_count: Optional[int] = 0
    serror_rate: Optional[float] = 0.0
    srv_serror_rate: Optional[float] = 0.0
    rerror_rate: Optional[float] = 0.0
    srv_rerror_rate: Optional[float] = 0.0
    same_srv_rate: Optional[float] = 0.0
    diff_srv_rate: Optional[float] = 0.0
    srv_diff_host_rate: Optional[float] = 0.0
    dst_host_count: Optional[int] = 0
    dst_host_srv_count: Optional[int] = 0
    dst_host_same_srv_rate: Optional[float] = 0.0
    dst_host_diff_srv_rate: Optional[float] = 0.0
    dst_host_same_src_port_rate: Optional[float] = 0.0
    dst_host_srv_diff_host_rate: Optional[float] = 0.0
    dst_host_serror_rate: Optional[float] = 0.0
    dst_host_srv_serror_rate: Optional[float] = 0.0
    dst_host_rerror_rate: Optional[float] = 0.0
    dst_host_srv_rerror_rate: Optional[float] = 0.0
    src_ip: Optional[str] = "0.0.0.0"
    dst_ip: Optional[str] = "0.0.0.0"


class PredictResponse(BaseModel):
    prediction: str
    confidence: float
    is_threat: bool
    model_votes: Dict[str, str]
    model_confidences: Dict[str, float]
    top_features: List[Dict[str, Any]]
    log_id: Optional[int] = None


class BatchPredictRequest(BaseModel):
    records: List[Dict[str, Any]]


class BatchPredictResponse(BaseModel):
    results: List[PredictResponse]
    summary: Dict[str, int]


@router.post("", response_model=PredictResponse)
def predict(
    request: PredictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Predict if network traffic is normal or an attack using ensemble voting."""
    features = request.model_dump(exclude={"src_ip", "dst_ip"})
    
    try:
        result = ids_model.predict(features)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
    
    # Log the detection
    log_entry = DetectionLog(
        user_id=current_user.id,
        input_features=json.dumps(features),
        prediction=result["prediction"],
        confidence=result["confidence"],
        model_votes=json.dumps(result["model_votes"]),
        top_features=json.dumps(result["top_features"]),
        src_ip=request.src_ip or "0.0.0.0",
        dst_ip=request.dst_ip or "0.0.0.0"
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    
    return PredictResponse(
        prediction=result["prediction"],
        confidence=result["confidence"],
        is_threat=result["is_threat"],
        model_votes=result["model_votes"],
        model_confidences=result["model_confidences"],
        top_features=result["top_features"],
        log_id=log_entry.id
    )


@router.post("/batch", response_model=BatchPredictResponse)
def predict_batch(
    request: BatchPredictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Predict multiple records at once."""
    results = []
    summary = {}
    
    for record in request.records[:100]:  # Limit to 100 records per batch
        try:
            src_ip = record.pop("src_ip", "0.0.0.0")
            dst_ip = record.pop("dst_ip", "0.0.0.0")
            result = ids_model.predict(record)
            
            # Log
            log_entry = DetectionLog(
                user_id=current_user.id,
                input_features=json.dumps(record),
                prediction=result["prediction"],
                confidence=result["confidence"],
                model_votes=json.dumps(result["model_votes"]),
                top_features=json.dumps(result["top_features"]),
                src_ip=src_ip,
                dst_ip=dst_ip
            )
            db.add(log_entry)
            db.commit()
            db.refresh(log_entry)
            
            response = PredictResponse(
                prediction=result["prediction"],
                confidence=result["confidence"],
                is_threat=result["is_threat"],
                model_votes=result["model_votes"],
                model_confidences=result["model_confidences"],
                top_features=result["top_features"],
                log_id=log_entry.id
            )
            results.append(response)
            
            # Update summary
            pred = result["prediction"]
            summary[pred] = summary.get(pred, 0) + 1
            
        except Exception:
            continue
    
    return BatchPredictResponse(results=results, summary=summary)


@router.get("/models")
def get_model_info():
    """Get information about the ML models."""
    return ids_model.get_model_stats()
