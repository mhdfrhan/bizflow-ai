"""
BizFlow AI Engine - Main Application
FastAPI application for business process analysis
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.api.routes import router as api_router
from app.services.analyzer import BusinessAnalyzer

load_dotenv()

# Initialize analyzer on startup
analyzer: BusinessAnalyzer = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup and shutdown."""
    global analyzer
    print("🚀 Starting BizFlow AI Engine...")
    analyzer = BusinessAnalyzer()
    print("✅ AI Engine initialized successfully")
    yield
    print("👋 Shutting down AI Engine...")


app = FastAPI(
    title="BizFlow AI Engine",
    description="AI-powered business process analysis engine for UMKM",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api")


@app.get("/")
async def root():
    """Root endpoint for health check."""
    return {
        "service": "BizFlow AI Engine",
        "status": "operational",
        "version": os.getenv("MODEL_VERSION", "1.0.0"),
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "analyzer_ready": analyzer is not None,
    }


def get_analyzer() -> BusinessAnalyzer:
    """Get the global analyzer instance."""
    return analyzer


if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
