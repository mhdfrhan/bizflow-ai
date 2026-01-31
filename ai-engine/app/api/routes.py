"""API Routes for BizFlow AI Engine."""
from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalysisRequest, AnalysisResponse
from app.services.analyzer import BusinessAnalyzer

router = APIRouter()

# Global analyzer instance
_analyzer: BusinessAnalyzer = None


def get_analyzer() -> BusinessAnalyzer:
    """Get or create analyzer instance."""
    global _analyzer
    if _analyzer is None:
        _analyzer = BusinessAnalyzer()
    return _analyzer


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_business(request: AnalysisRequest) -> AnalysisResponse:
    """
    Analyze business process data and return comprehensive analysis results.
    
    This endpoint receives business metrics and returns:
    - Overall health score
    - Category-wise scores
    - Identified issues
    - Strength areas
    - Actionable recommendations
    """
    try:
        analyzer = get_analyzer()
        result = analyzer.analyze(request)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.get("/model-info")
async def get_model_info():
    """Get information about the AI model."""
    analyzer = get_analyzer()
    return {
        "version": analyzer.model_version,
        "capabilities": [
            "financial_analysis",
            "operational_analysis", 
            "sales_analysis",
            "inventory_analysis",
            "clustering",
            "recommendation_generation",
        ],
        "supported_industries": list(analyzer.benchmarks.keys()),
    }
