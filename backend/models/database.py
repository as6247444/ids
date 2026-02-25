from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import DATABASE_URL

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    
    detection_logs = relationship("DetectionLog", back_populates="user")


class DetectionLog(Base):
    __tablename__ = "detection_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    input_features = Column(Text, nullable=False)  # JSON string of input features
    prediction = Column(String(50), nullable=False)  # attack type
    confidence = Column(Float, nullable=False)
    model_votes = Column(Text, nullable=True)  # JSON string of individual model predictions
    top_features = Column(Text, nullable=True)  # JSON string of top contributing features
    src_ip = Column(String(50), default="0.0.0.0")
    dst_ip = Column(String(50), default="0.0.0.0")
    
    user = relationship("User", back_populates="detection_logs")


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
