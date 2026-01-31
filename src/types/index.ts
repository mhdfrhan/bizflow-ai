// User Types
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: "user" | "admin";
  isVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

// Business Profile Types
export type BusinessType = "individual" | "cv" | "pt" | "ud" | "cooperative" | "other";
export type BusinessScale = "micro" | "small" | "medium";
export type RevenueRange = "below_10m" | "10m_50m" | "50m_100m" | "100m_300m" | "300m_500m" | "above_500m";

export interface BusinessProfile {
  id: string;
  userId: string;
  businessName: string;
  businessType: BusinessType;
  industrySector: string;
  businessScale: BusinessScale;
  employeeCount: number;
  monthlyRevenueRange: RevenueRange;
  locationCity: string;
  locationProvince: string;
  establishedYear: number;
  businessDescription?: string;
  mainProducts?: string;
  targetMarket?: string;
  hasOnlinePresence: boolean;
  onlinePlatforms?: string[];
  createdAt: string;
  updatedAt: string;
}

// Process Input Types
export type ProcessCategory = "financial" | "operational" | "sales" | "inventory";
export type PeriodType = "weekly" | "monthly" | "quarterly";
export type ProcessStatus = "draft" | "submitted" | "analyzed";

export interface ProcessInputDetail {
  id: string;
  category: ProcessCategory;
  subcategory?: string;
  metricName: string;
  metricValue: number;
  metricUnit: string;
  notes?: string;
}

export interface ProcessInput {
  id: string;
  businessProfileId: string;
  inputDate: string;
  periodStart: string;
  periodEnd: string;
  periodType: PeriodType;
  status: ProcessStatus;
  notes?: string;
  details: ProcessInputDetail[];
  analysisResult?: AnalysisResult;
  createdAt: string;
  updatedAt: string;
}

// Analysis Types
export type HealthStatus = "critical" | "warning" | "stable" | "good" | "excellent";
export type Severity = "low" | "medium" | "high";
export type Impact = "low" | "medium" | "high";
export type Effort = "easy" | "moderate" | "hard";

export interface CategoryScores {
  financial: number;
  operational: number;
  sales: number;
  inventory: number;
}

export interface ClusterProfile {
  label: string;
  description: string;
}

export interface IdentifiedIssue {
  category: ProcessCategory;
  severity: Severity;
  title: string;
  description: string;
}

export interface StrengthArea {
  category: ProcessCategory;
  title: string;
  description: string;
}

export interface ActionStep {
  order: number;
  action: string;
}

export interface Recommendation {
  id: string;
  priority: number;
  category: ProcessCategory;
  title: string;
  description: string;
  actionSteps: ActionStep[];
  expectedImpact: Impact;
  estimatedEffort: Effort;
  estimatedTimeframe?: string;
  isImplemented: boolean;
  implementedAt?: string;
  implementationNotes?: string;
}

export interface AnalysisResult {
  id: string;
  processInputId: string;
  overallScore: number;
  categoryScores: CategoryScores;
  healthStatus: HealthStatus;
  clusterProfile: ClusterProfile;
  identifiedIssues: IdentifiedIssue[];
  strengthAreas: StrengthArea[];
  recommendations: Recommendation[];
  analysisSummary: string;
  analyzedAt: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
  requestId: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  timestamp: string;
  requestId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}
