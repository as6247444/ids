import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models.database import init_db
from models.ml_model import ids_model
from routers import auth, predict, history, dashboard


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database and load ML models on startup."""
    print("Initializing Intrusion Detection System...")
    init_db()
    print("Database initialized.")
    try:
        ids_model.load()
        print("ML models loaded.")
    except Exception as e:
        print(f"Warning: Failed to load ML models ({e}). IDS will run in mock mode.")
    print("IDS API ready!")
    yield


app = FastAPI(
    title="Intrusion Detection System API",
    description="AI-powered Network Intrusion Detection System using ensemble ML models",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(history.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {
        "name": "Intrusion Detection System API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "models_loaded": ids_model.is_loaded,
        "models_available": list(ids_model.models.keys())
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
