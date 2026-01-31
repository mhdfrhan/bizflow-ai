"""Pydantic models for request/response schemas."""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from enum import Enum


class ProcessCategory(str, Enum):
    FINANCIAL = "financial"
    OPERATIONAL = "operational"
    SALES = "sales"
    INVENTORY = "inventory"
    HUMAN_RESOURCE = "human_resource"
    MARKETING = "marketing"


class HealthStatus(str, Enum):
    CRITICAL = "critical"
    WARNING = "warning"
    STABLE = "stable"
    GOOD = "good"
    EXCELLENT = "excellent"


class Impact(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Effort(str, Enum):
    EASY = "easy"
    MODERATE = "moderate"
    HARD = "hard"


class BusinessProfile(BaseModel):
    """Business profile data."""
    business_type: str
    industry_sector: str
    business_scale: str
    employee_count: int


class Period(BaseModel):
    """Analysis period."""
    start: str
    end: str
    type: str


class Metric(BaseModel):
    """Input metric data."""
    category: ProcessCategory
    metric_name: str
    metric_value: float
    metric_unit: str


class AnalysisRequest(BaseModel):
    """Request schema for analysis."""
    process_input_id: str
    business_profile: BusinessProfile
    period: Period
    metrics: List[Metric]


class ActionStep(BaseModel):
    """Recommendation action step."""
    order: int
    action: str


class Recommendation(BaseModel):
    """Analysis recommendation."""
    category: str
    title: str
    description: str
    action_steps: List[ActionStep]
    expected_impact: Impact
    estimated_effort: Effort
    estimated_timeframe: str


class Issue(BaseModel):
    """Identified issue."""
    category: str
    severity: str
    title: str
    description: str


class Strength(BaseModel):
    """Strength area."""
    category: str
    title: str
    description: str


class ClusterProfile(BaseModel):
    """Cluster profile from analysis."""
    label: str
    description: str


class CategoryScores(BaseModel):
    """Scores per category."""
    financial: float
    operational: float
    sales: float
    inventory: float


class AnalysisResponse(BaseModel):
    """Response schema for analysis."""
    process_input_id: str
    overall_score: float
    category_scores: CategoryScores
    health_status: HealthStatus
    cluster_profile: ClusterProfile
    identified_issues: List[Issue]
    strength_areas: List[Strength]
    recommendations: List[Recommendation]
    summary: str
    model_version: str
