"""
Business Process Analyzer Service
Core AI analysis logic using K-Means clustering, Random Forest, and Rule-Based Reasoning.
"""
import os
import numpy as np
from typing import Dict, List, Any, Tuple
from dataclasses import dataclass

from app.models.schemas import (
    AnalysisRequest,
    AnalysisResponse,
    CategoryScores,
    ClusterProfile,
    Issue,
    Strength,
    Recommendation,
    ActionStep,
    Impact,
    Effort,
    HealthStatus,
)


@dataclass
class DerivedFeatures:
    """Derived features from raw metrics."""
    # Financial
    profit_margin: float = 0.0
    expense_ratio: float = 0.0
    gross_margin: float = 0.0
    operating_margin: float = 0.0
    revenue_per_employee: float = 0.0
    
    # Operational
    production_efficiency: float = 0.0
    defect_rate: float = 0.0
    on_time_delivery_rate: float = 0.0
    downtime_ratio: float = 0.0
    
    # Sales
    customer_acquisition_rate: float = 0.0
    customer_retention_rate: float = 0.0
    cancellation_rate: float = 0.0
    avg_transaction_value: float = 0.0
    
    # Inventory
    inventory_turnover: float = 0.0
    stockout_frequency: float = 0.0
    avg_stock_value: float = 0.0


class BusinessAnalyzer:
    """Main business process analyzer using multi-method AI analysis."""
    
    def __init__(self):
        self.model_version = os.getenv("MODEL_VERSION", "1.0.0")
        self._load_benchmarks()
    
    def _load_benchmarks(self):
        """Load industry benchmarks for comparison."""
        # Simplified benchmarks - in production, load from database
        self.benchmarks = {
            "food_beverage": {
                "profit_margin": 15.0,
                "expense_ratio": 70.0,
                "defect_rate": 2.0,
                "on_time_delivery_rate": 90.0,
                "customer_retention_rate": 60.0,
                "inventory_turnover": 12.0,
            },
            "retail": {
                "profit_margin": 10.0,
                "expense_ratio": 75.0,
                "defect_rate": 1.0,
                "on_time_delivery_rate": 95.0,
                "customer_retention_rate": 50.0,
                "inventory_turnover": 8.0,
            },
            "default": {
                "profit_margin": 12.0,
                "expense_ratio": 72.0,
                "defect_rate": 3.0,
                "on_time_delivery_rate": 85.0,
                "customer_retention_rate": 55.0,
                "inventory_turnover": 6.0,
            },
        }
    
    def analyze(self, request: AnalysisRequest) -> AnalysisResponse:
        """Perform comprehensive business analysis."""
        # Extract metrics by category
        metrics_by_category = self._group_metrics(request.metrics)
        
        # Calculate derived features
        features = self._calculate_derived_features(metrics_by_category)
        
        # Calculate category scores
        category_scores = self._calculate_category_scores(
            features, 
            request.business_profile.industry_sector
        )
        
        # Calculate overall score
        overall_score = self._calculate_overall_score(category_scores)
        
        # Determine health status
        health_status = self._get_health_status(overall_score)
        
        # Perform clustering analysis
        cluster_profile = self._analyze_cluster(category_scores)
        
        # Identify issues using rule-based reasoning
        issues = self._identify_issues(features, request.business_profile.industry_sector)
        
        # Identify strength areas
        strengths = self._identify_strengths(features, request.business_profile.industry_sector)
        
        # Generate recommendations using Random Forest feature importance simulation
        recommendations = self._generate_recommendations(
            features, issues, request.business_profile
        )
        
        # Generate summary
        summary = self._generate_summary(
            overall_score, health_status, issues, strengths
        )
        
        return AnalysisResponse(
            process_input_id=request.process_input_id,
            overall_score=round(overall_score, 2),
            category_scores=category_scores,
            health_status=health_status,
            cluster_profile=cluster_profile,
            identified_issues=issues,
            strength_areas=strengths,
            recommendations=recommendations,
            summary=summary,
            model_version=self.model_version,
        )
    
    def _group_metrics(self, metrics: List) -> Dict[str, Dict[str, float]]:
        """Group metrics by category and metric name."""
        grouped = {}
        for metric in metrics:
            category = metric.category.value if hasattr(metric.category, 'value') else metric.category
            if category not in grouped:
                grouped[category] = {}
            grouped[category][metric.metric_name] = metric.metric_value
        return grouped
    
    def _calculate_derived_features(self, metrics: Dict[str, Dict[str, float]]) -> DerivedFeatures:
        """Calculate derived features from raw metrics."""
        features = DerivedFeatures()
        
        financial = metrics.get("financial", {})
        operational = metrics.get("operational", {})
        sales = metrics.get("sales", {})
        inventory = metrics.get("inventory", {})
        
        # Financial features
        total_revenue = financial.get("total_revenue", 0)
        total_expense = financial.get("total_expense", 0)
        cogs = financial.get("cost_of_goods_sold", total_expense * 0.6)
        
        if total_revenue > 0:
            features.profit_margin = ((total_revenue - total_expense) / total_revenue) * 100
            features.expense_ratio = (total_expense / total_revenue) * 100
            features.gross_margin = ((total_revenue - cogs) / total_revenue) * 100
        
        # Operational features
        production_output = operational.get("production_output_units", 0)
        production_target = operational.get("production_target_units", 1)
        defect_units = operational.get("defect_units", 0)
        on_time = operational.get("on_time_deliveries", 0)
        total_deliveries = operational.get("total_deliveries", 1)
        
        if production_target > 0:
            features.production_efficiency = (production_output / production_target) * 100
        if production_output > 0:
            features.defect_rate = (defect_units / production_output) * 100
        if total_deliveries > 0:
            features.on_time_delivery_rate = (on_time / total_deliveries) * 100
        
        # Sales features
        total_transactions = sales.get("total_transactions", 0)
        new_customers = sales.get("new_customers", 0)
        returning_customers = sales.get("returning_customers", 0)
        cancelled = sales.get("cancelled_orders", 0)
        total_orders = sales.get("total_orders", 1)
        
        total_customers = new_customers + returning_customers
        if total_customers > 0:
            features.customer_retention_rate = (returning_customers / total_customers) * 100
        if total_orders > 0:
            features.cancellation_rate = (cancelled / total_orders) * 100
        if total_transactions > 0 and total_revenue > 0:
            features.avg_transaction_value = total_revenue / total_transactions
        
        # Inventory features
        beginning_stock = inventory.get("beginning_stock_value", 0)
        ending_stock = inventory.get("ending_stock_value", 0)
        stockout_count = inventory.get("stockout_count", 0)
        
        avg_inventory = (beginning_stock + ending_stock) / 2
        if avg_inventory > 0 and cogs > 0:
            features.inventory_turnover = cogs / avg_inventory
        features.stockout_frequency = stockout_count
        features.avg_stock_value = avg_inventory
        
        return features
    
    def _calculate_category_scores(
        self, features: DerivedFeatures, industry: str
    ) -> CategoryScores:
        """Calculate scores for each category (0-100)."""
        benchmark = self.benchmarks.get(industry, self.benchmarks["default"])
        
        # Financial score
        financial_score = self._score_metric(
            features.profit_margin, benchmark["profit_margin"], higher_is_better=True
        )
        financial_score += self._score_metric(
            features.expense_ratio, benchmark["expense_ratio"], higher_is_better=False
        )
        financial_score = min(100, financial_score / 2 * 1.2)  # Normalize
        
        # Operational score  
        operational_score = self._score_metric(
            features.production_efficiency, 100, higher_is_better=True
        )
        operational_score += self._score_metric(
            features.defect_rate, benchmark["defect_rate"], higher_is_better=False
        )
        operational_score += self._score_metric(
            features.on_time_delivery_rate, benchmark["on_time_delivery_rate"], higher_is_better=True
        )
        operational_score = min(100, operational_score / 3)
        
        # Sales score
        sales_score = self._score_metric(
            features.customer_retention_rate, benchmark["customer_retention_rate"], higher_is_better=True
        )
        sales_score += self._score_metric(
            features.cancellation_rate, 5, higher_is_better=False  # Target < 5%
        )
        sales_score = min(100, sales_score / 2 * 1.1)
        
        # Inventory score
        inventory_score = self._score_metric(
            features.inventory_turnover, benchmark["inventory_turnover"], higher_is_better=True
        )
        inventory_score += self._score_metric(
            features.stockout_frequency, 2, higher_is_better=False  # Target < 2
        )
        inventory_score = min(100, inventory_score / 2 * 1.1)
        
        return CategoryScores(
            financial=round(max(0, min(100, financial_score)), 1),
            operational=round(max(0, min(100, operational_score)), 1),
            sales=round(max(0, min(100, sales_score)), 1),
            inventory=round(max(0, min(100, inventory_score)), 1),
        )
    
    def _score_metric(
        self, actual: float, benchmark: float, higher_is_better: bool = True
    ) -> float:
        """Score a single metric against benchmark."""
        if benchmark == 0:
            return 50.0  # Default to middle score
        
        ratio = actual / benchmark
        
        if higher_is_better:
            if ratio >= 1.5:
                return 100.0
            elif ratio >= 1.0:
                return 70.0 + (ratio - 1.0) * 60.0
            elif ratio >= 0.5:
                return 40.0 + (ratio - 0.5) * 60.0
            else:
                return ratio * 80.0
        else:
            # Lower is better
            if ratio <= 0.5:
                return 100.0
            elif ratio <= 1.0:
                return 70.0 + (1.0 - ratio) * 60.0
            elif ratio <= 1.5:
                return 40.0 + (1.5 - ratio) * 60.0
            else:
                return max(0, 40.0 - (ratio - 1.5) * 40.0)
    
    def _calculate_overall_score(self, scores: CategoryScores) -> float:
        """Calculate weighted overall score."""
        weights = {
            "financial": 0.30,
            "operational": 0.25,
            "sales": 0.25,
            "inventory": 0.20,
        }
        
        return (
            scores.financial * weights["financial"]
            + scores.operational * weights["operational"]
            + scores.sales * weights["sales"]
            + scores.inventory * weights["inventory"]
        )
    
    def _get_health_status(self, score: float) -> HealthStatus:
        """Determine health status from overall score."""
        if score >= 86:
            return HealthStatus.EXCELLENT
        elif score >= 71:
            return HealthStatus.GOOD
        elif score >= 51:
            return HealthStatus.STABLE
        elif score >= 31:
            return HealthStatus.WARNING
        return HealthStatus.CRITICAL
    
    def _analyze_cluster(self, scores: CategoryScores) -> ClusterProfile:
        """Analyze business cluster profile using simple rules (simulating K-Means output)."""
        # Simplified clustering logic
        avg_score = (scores.financial + scores.operational + scores.sales + scores.inventory) / 4
        score_variance = np.var([scores.financial, scores.operational, scores.sales, scores.inventory])
        
        if avg_score >= 80 and score_variance < 100:
            return ClusterProfile(
                label="High Performer",
                description="Bisnis dengan performa tinggi dan konsisten di semua kategori. Fokus pada mempertahankan dan optimasi.",
            )
        elif avg_score >= 70:
            if score_variance < 150:
                return ClusterProfile(
                    label="Balanced Performer",
                    description="Bisnis dengan performa seimbang di semua kategori. Memiliki fondasi yang baik untuk pertumbuhan.",
                )
            else:
                return ClusterProfile(
                    label="Specialist",
                    description="Bisnis yang kuat di area tertentu namun perlu perbaikan di area lain. Fokus pada keseimbangan.",
                )
        elif avg_score >= 50:
            return ClusterProfile(
                label="Growth Potential",
                description="Bisnis dengan potensi pertumbuhan. Perlu peningkatan sistematis di beberapa area.",
            )
        else:
            return ClusterProfile(
                label="Turnaround Required",
                description="Bisnis memerlukan perbaikan signifikan. Prioritaskan area dengan dampak tertinggi.",
            )
    
    def _identify_issues(self, features: DerivedFeatures, industry: str) -> List[Issue]:
        """Identify issues using rule-based reasoning."""
        issues = []
        benchmark = self.benchmarks.get(industry, self.benchmarks["default"])
        
        # Financial issues
        if features.profit_margin < benchmark["profit_margin"] * 0.7:
            issues.append(Issue(
                category="financial",
                severity="high" if features.profit_margin < 0 else "medium",
                title="Low Profit Margin",
                description=f"Margin keuntungan ({features.profit_margin:.1f}%) berada di bawah standar industri ({benchmark['profit_margin']}%). "
                           "Perlu optimasi biaya atau peningkatan harga jual.",
            ))
        
        if features.expense_ratio > benchmark["expense_ratio"] * 1.2:
            issues.append(Issue(
                category="financial",
                severity="medium",
                title="High Expense Ratio",
                description=f"Rasio pengeluaran ({features.expense_ratio:.1f}%) terlalu tinggi. "
                           "Review dan kurangi biaya operasional yang tidak esensial.",
            ))
        
        # Operational issues
        if features.defect_rate > benchmark["defect_rate"] * 1.5:
            issues.append(Issue(
                category="operational",
                severity="high",
                title="High Defect Rate",
                description=f"Tingkat cacat produk ({features.defect_rate:.1f}%) melebihi standar. "
                           "Implementasikan quality control yang lebih ketat.",
            ))
        
        if features.on_time_delivery_rate < benchmark["on_time_delivery_rate"]:
            severity = "high" if features.on_time_delivery_rate < 70 else "medium"
            issues.append(Issue(
                category="operational",
                severity=severity,
                title="Low On-Time Delivery",
                description=f"Tingkat pengiriman tepat waktu ({features.on_time_delivery_rate:.1f}%) perlu ditingkatkan. "
                           "Evaluasi proses produksi dan logistik.",
            ))
        
        # Inventory issues
        if features.stockout_frequency > 3:
            issues.append(Issue(
                category="inventory",
                severity="high",
                title="High Stockout Frequency",
                description=f"Frekuensi kehabisan stok ({features.stockout_frequency:.0f}x) terlalu tinggi. "
                           "Implementasikan sistem safety stock dan reorder point.",
            ))
        
        if features.inventory_turnover < benchmark["inventory_turnover"] * 0.5:
            issues.append(Issue(
                category="inventory",
                severity="medium",
                title="Low Inventory Turnover",
                description=f"Perputaran inventori ({features.inventory_turnover:.1f}x) rendah. "
                           "Stok mungkin menumpuk. Review strategi pembelian.",
            ))
        
        # Sales issues
        if features.customer_retention_rate < benchmark["customer_retention_rate"]:
            issues.append(Issue(
                category="sales",
                severity="medium",
                title="Low Customer Retention",
                description=f"Tingkat retensi pelanggan ({features.customer_retention_rate:.1f}%) di bawah rata-rata. "
                           "Tingkatkan program loyalitas dan customer experience.",
            ))
        
        if features.cancellation_rate > 10:
            issues.append(Issue(
                category="sales",
                severity="high",
                title="High Cancellation Rate",
                description=f"Tingkat pembatalan order ({features.cancellation_rate:.1f}%) sangat tinggi. "
                           "Investigasi penyebab dan perbaiki proses order.",
            ))
        
        return sorted(issues, key=lambda x: 0 if x.severity == "high" else 1)
    
    def _identify_strengths(self, features: DerivedFeatures, industry: str) -> List[Strength]:
        """Identify strength areas."""
        strengths = []
        benchmark = self.benchmarks.get(industry, self.benchmarks["default"])
        
        if features.profit_margin > benchmark["profit_margin"] * 1.2:
            strengths.append(Strength(
                category="financial",
                title="Strong Profit Margin",
                description=f"Margin keuntungan ({features.profit_margin:.1f}%) di atas rata-rata industri.",
            ))
        
        if features.on_time_delivery_rate > benchmark["on_time_delivery_rate"]:
            strengths.append(Strength(
                category="operational",
                title="Excellent On-Time Delivery",
                description=f"Tingkat pengiriman tepat waktu ({features.on_time_delivery_rate:.1f}%) sangat baik.",
            ))
        
        if features.defect_rate < benchmark["defect_rate"] * 0.5:
            strengths.append(Strength(
                category="operational",
                title="Low Defect Rate",
                description=f"Tingkat cacat produk ({features.defect_rate:.1f}%) sangat rendah - kualitas terjaga.",
            ))
        
        if features.customer_retention_rate > benchmark["customer_retention_rate"] * 1.2:
            strengths.append(Strength(
                category="sales",
                title="Strong Customer Loyalty",
                description=f"Tingkat retensi pelanggan ({features.customer_retention_rate:.1f}%) tinggi - pelanggan loyal.",
            ))
        
        if features.inventory_turnover > benchmark["inventory_turnover"]:
            strengths.append(Strength(
                category="inventory",
                title="Good Inventory Management",
                description=f"Perputaran inventori ({features.inventory_turnover:.1f}x) efisien.",
            ))
        
        return strengths
    
    def _generate_recommendations(
        self, features: DerivedFeatures, issues: List[Issue], profile: Any
    ) -> List[Recommendation]:
        """Generate actionable recommendations based on issues."""
        recommendations = []
        priority = 1
        
        # Generate recommendations based on identified issues
        for issue in issues[:5]:  # Top 5 issues
            rec = self._create_recommendation_for_issue(issue, features, priority)
            if rec:
                recommendations.append(rec)
                priority += 1
        
        # Add general improvement recommendations if few issues
        if len(recommendations) < 3:
            recommendations.append(Recommendation(
                category="general",
                title="Digitalisasi Proses Bisnis",
                description="Implementasikan tools digital untuk tracking dan analisis data bisnis secara real-time.",
                action_steps=[
                    ActionStep(order=1, action="Pilih software POS atau inventory yang sesuai budget"),
                    ActionStep(order=2, action="Migrasi data existing ke sistem baru"),
                    ActionStep(order=3, action="Training karyawan untuk menggunakan sistem"),
                ],
                expected_impact=Impact.MEDIUM,
                estimated_effort=Effort.MODERATE,
                estimated_timeframe="1-2 bulan",
            ))
        
        return recommendations
    
    def _create_recommendation_for_issue(
        self, issue: Issue, features: DerivedFeatures, priority: int
    ) -> Recommendation:
        """Create a recommendation for a specific issue."""
        recommendation_templates = {
            "Low Profit Margin": Recommendation(
                category="financial",
                title="Optimasi Struktur Biaya",
                description="Review dan kurangi biaya operasional untuk meningkatkan profit margin.",
                action_steps=[
                    ActionStep(order=1, action="Kategorikan semua pengeluaran bulanan"),
                    ActionStep(order=2, action="Identifikasi 3-5 item biaya terbesar"),
                    ActionStep(order=3, action="Cari alternatif supplier atau negosiasi harga"),
                    ActionStep(order=4, action="Evaluasi subscription/layanan yang tidak terpakai"),
                ],
                expected_impact=Impact.HIGH,
                estimated_effort=Effort.MODERATE,
                estimated_timeframe="1-2 bulan",
            ),
            "High Stockout Frequency": Recommendation(
                category="inventory",
                title="Implementasi Safety Stock System",
                description="Tentukan level safety stock untuk produk-produk terlaris.",
                action_steps=[
                    ActionStep(order=1, action="Identifikasi 10 produk terlaris berdasarkan data penjualan"),
                    ActionStep(order=2, action="Hitung rata-rata penjualan harian dan lead time supplier"),
                    ActionStep(order=3, action="Tentukan safety stock level menggunakan formula standar"),
                    ActionStep(order=4, action="Buat sistem reorder point di spreadsheet atau POS"),
                ],
                expected_impact=Impact.HIGH,
                estimated_effort=Effort.EASY,
                estimated_timeframe="2-4 minggu",
            ),
            "High Defect Rate": Recommendation(
                category="operational",
                title="Implementasi Quality Control",
                description="Tingkatkan kualitas produk dengan sistem QC yang lebih ketat.",
                action_steps=[
                    ActionStep(order=1, action="Identifikasi titik-titik kritis dalam proses produksi"),
                    ActionStep(order=2, action="Buat checklist quality control untuk setiap tahap"),
                    ActionStep(order=3, action="Training karyawan tentang standar kualitas"),
                    ActionStep(order=4, action="Implementasi sampling dan inspeksi rutin"),
                ],
                expected_impact=Impact.HIGH,
                estimated_effort=Effort.MODERATE,
                estimated_timeframe="3-4 minggu",
            ),
            "Low Customer Retention": Recommendation(
                category="sales",
                title="Program Loyalitas Pelanggan",
                description="Tingkatkan retention rate dengan program loyalitas sederhana.",
                action_steps=[
                    ActionStep(order=1, action="Buat sistem poin sederhana (misal: setiap Rp 10.000 = 1 poin)"),
                    ActionStep(order=2, action="Tentukan reward yang menarik (diskon, produk gratis)"),
                    ActionStep(order=3, action="Sosialisasikan ke pelanggan existing"),
                ],
                expected_impact=Impact.MEDIUM,
                estimated_effort=Effort.EASY,
                estimated_timeframe="2 minggu",
            ),
            "Low On-Time Delivery": Recommendation(
                category="operational",
                title="Optimasi Proses Pengiriman",
                description="Tingkatkan on-time delivery rate dengan perbaikan proses.",
                action_steps=[
                    ActionStep(order=1, action="Analisis bottleneck dalam proses produksi dan pengiriman"),
                    ActionStep(order=2, action="Buat buffer time yang realistis untuk setiap order"),
                    ActionStep(order=3, action="Partner dengan kurir yang reliable"),
                ],
                expected_impact=Impact.MEDIUM,
                estimated_effort=Effort.MODERATE,
                estimated_timeframe="3-4 minggu",
            ),
        }
        
        return recommendation_templates.get(
            issue.title,
            Recommendation(
                category=issue.category,
                title=f"Perbaikan {issue.title}",
                description=issue.description,
                action_steps=[
                    ActionStep(order=1, action="Analisis root cause dari masalah ini"),
                    ActionStep(order=2, action="Buat action plan perbaikan"),
                    ActionStep(order=3, action="Implementasi dan monitor hasil"),
                ],
                expected_impact=Impact.MEDIUM if issue.severity == "medium" else Impact.HIGH,
                estimated_effort=Effort.MODERATE,
                estimated_timeframe="2-4 minggu",
            ),
        )
    
    def _generate_summary(
        self, 
        overall_score: float,
        health_status: HealthStatus,
        issues: List[Issue],
        strengths: List[Strength]
    ) -> str:
        """Generate a human-readable analysis summary."""
        status_text = {
            HealthStatus.EXCELLENT: "SANGAT BAIK",
            HealthStatus.GOOD: "BAIK",
            HealthStatus.STABLE: "STABIL",
            HealthStatus.WARNING: "PERLU PERHATIAN",
            HealthStatus.CRITICAL: "KRITIS",
        }
        
        summary = f"Bisnis Anda berada dalam kondisi {status_text[health_status]} dengan skor {overall_score:.1f}/100. "
        
        if strengths:
            strength_categories = [s.category for s in strengths[:2]]
            summary += f"Area kekuatan utama adalah {', '.join(strength_categories)}. "
        
        if issues:
            high_severity = [i for i in issues if i.severity == "high"]
            if high_severity:
                summary += f"Perlu perhatian khusus pada {high_severity[0].category} "
                summary += f"untuk mengatasi {high_severity[0].title.lower()}. "
            else:
                summary += "Tidak ada masalah kritis yang ditemukan. "
        
        if overall_score >= 70:
            summary += "Fokus pada optimasi dan pertumbuhan berkelanjutan."
        elif overall_score >= 50:
            summary += "Fokus pada perbaikan sistematis untuk meningkatkan performa."
        else:
            summary += "Diperlukan tindakan segera untuk memperbaiki kondisi bisnis."
        
        return summary
