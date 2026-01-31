"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/common";
import { HealthGauge } from "@/components/charts/health-gauge";
import { CategoryScoresCard } from "@/components/charts/category-scores";
import { useBusinessStore } from "@/stores/business-store";
import { api } from "@/services/api";
import { generateAnalysisPdf } from "@/lib/pdf-generator";
import { AnalysisResult, CategoryScores, Recommendation } from "@/types";
import {
	Download,
	CheckCircle2,
	AlertTriangle,
	Lightbulb,
	TrendingUp,
	ChevronRight,
	Star,
	Clock,
	Zap,
	ArrowLeft,
} from "lucide-react";

const getSeverityStyles = (severity: string) => {
	switch (severity) {
		case "high":
			return {
				bg: "bg-red-50",
				border: "border-red-200",
				icon: "text-red-500",
				badge: "bg-red-100 text-red-700",
			};
		case "medium":
			return {
				bg: "bg-amber-50",
				border: "border-amber-200",
				icon: "text-amber-500",
				badge: "bg-amber-100 text-amber-700",
			};
		default:
			return {
				bg: "bg-teal-50",
				border: "border-teal-200",
				icon: "text-teal-500",
				badge: "bg-teal-100 text-teal-700",
			};
	}
};

const getImpactStyles = (impact: string) => {
	switch (impact) {
		case "high":
			return "bg-emerald-100 text-emerald-700";
		case "medium":
			return "bg-teal-100 text-teal-700";
		default:
			return "bg-gray-100 text-gray-700";
	}
};

const getEffortStyles = (effort: string) => {
	switch (effort) {
		case "easy":
			return "bg-emerald-100 text-emerald-700";
		case "moderate":
			return "bg-amber-100 text-amber-700";
		default:
			return "bg-red-100 text-red-700";
	}
};

export default function AnalysisResultPage() {
	const searchParams = useSearchParams();
	const analysisId = searchParams.get("id");

	const { currentAnalysis, setCurrentAnalysis, businessProfile } = useBusinessStore();

	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
	const [updatingRec, setUpdatingRec] = useState<string | null>(null);

	useEffect(() => {
		fetchAnalysis();
	}, [analysisId]);

	const fetchAnalysis = async () => {
		setIsLoading(true);
		setError(null);

		try {
			let result: AnalysisResult;

			if (analysisId) {
				// Fetch specific analysis by ID
				const response = await api.analysis.getById(analysisId);
				result = response.data?.data;
			} else if (currentAnalysis) {
				// Use current analysis from store
				result = currentAnalysis;
			} else {
				// Fetch latest analysis
				const historyResponse = await api.analysis.getHistory({ limit: 1 });
				const analyses = historyResponse.data?.data?.items || [];
				if (analyses.length > 0) {
					result = analyses[0];
				} else {
					setError("Belum ada hasil analisis. Silakan input data bisnis terlebih dahulu.");
					setIsLoading(false);
					return;
				}
			}

			setAnalysis(result);
			setCurrentAnalysis(result);
		} catch (err: unknown) {
			console.error("Error fetching analysis:", err);
			const error = err as { response?: { status?: number; data?: { error?: { message?: string } } } };
			if (error.response?.status === 404) {
				setError("Hasil analisis tidak ditemukan.");
			} else {
				setError(error.response?.data?.error?.message || "Gagal memuat hasil analisis.");
			}
		} finally {
			setIsLoading(false);
		}
	};

	const handleDownloadReport = async () => {
		if (!analysis) return;

		try {
			await generateAnalysisPdf({
				analysis,
				businessName: businessProfile?.businessName,
			});
		} catch (err) {
			console.error("Error generating PDF:", err);
			alert("Gagal mengunduh laporan. Silakan coba lagi.");
		}
	};

	const handleToggleImplemented = async (rec: Recommendation) => {
		if (!analysis) return;

		setUpdatingRec(rec.id);

		try {
			await api.analysis.updateRecommendation(analysis.id, rec.id, {
				isImplemented: !rec.isImplemented,
			});

			// Update local state
			const updatedRecommendations = analysis.recommendations.map(r =>
				r.id === rec.id ? { ...r, isImplemented: !r.isImplemented } : r
			);

			const updatedAnalysis = { ...analysis, recommendations: updatedRecommendations };
			setAnalysis(updatedAnalysis);
			setCurrentAnalysis(updatedAnalysis);
		} catch (err) {
			console.error("Error updating recommendation:", err);
			alert("Gagal memperbarui status rekomendasi.");
		} finally {
			setUpdatingRec(null);
		}
	};

	// Loading state
	if (isLoading) {
		return (
			<DashboardLayout>
				<div className="space-y-8">
					<div className="flex justify-between">
						<div>
							<Skeleton className="h-8 w-48 mb-2" />
							<Skeleton className="h-5 w-64" />
						</div>
						<Skeleton className="h-10 w-32" />
					</div>
					<div className="grid lg:grid-cols-3 gap-6">
						<Card><CardContent className="p-6"><Skeleton className="h-48" /></CardContent></Card>
						<Card><CardContent className="p-6"><Skeleton className="h-48" /></CardContent></Card>
						<Card><CardContent className="p-6"><Skeleton className="h-48" /></CardContent></Card>
					</div>
					<Card><CardContent className="p-6"><Skeleton className="h-24" /></CardContent></Card>
				</div>
			</DashboardLayout>
		);
	}

	// Error state
	if (error || !analysis) {
		return (
			<DashboardLayout>
				<div className="flex flex-col items-center justify-center py-16">
					<div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
						<AlertTriangle className="w-8 h-8 text-red-500" />
					</div>
					<h2 className="text-xl font-semibold text-gray-900 mb-2">
						{error || "Hasil analisis tidak tersedia"}
					</h2>
					<p className="text-gray-600 mb-6">
						Silakan input data bisnis Anda untuk mendapatkan analisis.
					</p>
					<div className="flex gap-4">
						<Link href="/dashboard">
							<Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
								Kembali
							</Button>
						</Link>
						<Link href="/process-input/new">
							<Button>Input Data Bisnis</Button>
						</Link>
					</div>
				</div>
			</DashboardLayout>
		);
	}

	const analyzedDate = analysis.analyzedAt
		? new Date(analysis.analyzedAt).toLocaleDateString("id-ID", {
			day: "numeric",
			month: "long",
			year: "numeric",
		})
		: "-";

	return (
		<DashboardLayout>
			<div className="space-y-8">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
				>
					<div>
						<h1 className="text-2xl font-bold text-gray-900">Hasil Analisis</h1>
						<p className="text-gray-600">
							Dianalisis: {analyzedDate}
						</p>
					</div>
					<Button
						variant="secondary"
						leftIcon={<Download className="w-5 h-5" />}
						onClick={handleDownloadReport}
					>
						Download PDF
					</Button>
				</motion.div>

				{/* Main Scores Row */}
				<div className="grid lg:grid-cols-3 gap-6">
					{/* Health Score */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.1 }}
					>
						<Card className="h-full">
							<CardHeader>
								<CardTitle>Health Score</CardTitle>
							</CardHeader>
							<CardContent className="flex flex-col items-center">
								<HealthGauge score={analysis.overallScore} size="lg" />
							</CardContent>
						</Card>
					</motion.div>

					{/* Category Scores */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2 }}
					>
						<Card className="h-full">
							<CardHeader>
								<CardTitle>Skor per Kategori</CardTitle>
							</CardHeader>
							<CardContent>
								<CategoryScoresCard scores={analysis.categoryScores as CategoryScores} />
							</CardContent>
						</Card>
					</motion.div>

					{/* Cluster Profile */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.3 }}
					>
						<Card className="h-full bg-gradient-to-br from-teal-50 to-cyan-50">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Star className="w-5 h-5 text-teal-500" />
									Profil Bisnis Anda
								</CardTitle>
							</CardHeader>
							<CardContent>
								<h3 className="text-xl font-bold text-teal-700 mb-2">
									{analysis.clusterProfile?.label || "Balanced Performer"}
								</h3>
								<p className="text-gray-600">
									{analysis.clusterProfile?.description ||
										"Bisnis dengan performa seimbang di semua kategori."}
								</p>
							</CardContent>
						</Card>
					</motion.div>
				</div>

				{/* Summary */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.4 }}
				>
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Lightbulb className="w-5 h-5 text-amber-500" />
								Ringkasan Analisis
							</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-gray-700 leading-relaxed">
								{analysis.analysisSummary}
							</p>
						</CardContent>
					</Card>
				</motion.div>

				{/* Issues and Strengths Row */}
				<div className="grid lg:grid-cols-2 gap-6">
					{/* Issues */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.5 }}
					>
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<AlertTriangle className="w-5 h-5 text-amber-500" />
									Masalah Teridentifikasi ({analysis.identifiedIssues?.length || 0})
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{analysis.identifiedIssues?.length > 0 ? (
									analysis.identifiedIssues.map((issue, index) => {
										const styles = getSeverityStyles(issue.severity);
										return (
											<div
												key={index}
												className={`p-4 rounded-xl ${styles.bg} border ${styles.border}`}
											>
												<div className="flex items-start gap-3">
													<AlertTriangle className={`w-5 h-5 mt-0.5 ${styles.icon}`} />
													<div>
														<div className="flex items-center gap-2 mb-1">
															<span
																className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles.badge}`}
															>
																{issue.severity.toUpperCase()}
															</span>
															<span className="text-xs text-gray-500 capitalize">
																{issue.category}
															</span>
														</div>
														<h4 className="font-medium text-gray-900">{issue.title}</h4>
														<p className="text-sm text-gray-600 mt-1">
															{issue.description}
														</p>
													</div>
												</div>
											</div>
										);
									})
								) : (
									<p className="text-gray-500 text-center py-4">
										Tidak ada masalah teridentifikasi 🎉
									</p>
								)}
							</CardContent>
						</Card>
					</motion.div>

					{/* Strengths */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.6 }}
					>
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<TrendingUp className="w-5 h-5 text-emerald-500" />
									Area Kekuatan ({analysis.strengthAreas?.length || 0})
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{analysis.strengthAreas?.length > 0 ? (
									analysis.strengthAreas.map((strength, index) => (
										<div
											key={index}
											className="p-4 rounded-xl bg-emerald-50 border border-emerald-200"
										>
											<div className="flex items-start gap-3">
												<CheckCircle2 className="w-5 h-5 mt-0.5 text-emerald-500" />
												<div>
													<div className="flex items-center gap-2 mb-1">
														<span className="text-xs text-gray-500 capitalize">
															{strength.category}
														</span>
													</div>
													<h4 className="font-medium text-gray-900">
														{strength.title}
													</h4>
													<p className="text-sm text-gray-600 mt-1">
														{strength.description}
													</p>
												</div>
											</div>
										</div>
									))
								) : (
									<p className="text-gray-500 text-center py-4">
										Belum ada area kekuatan teridentifikasi
									</p>
								)}
							</CardContent>
						</Card>
					</motion.div>
				</div>

				{/* Recommendations */}
				{analysis.recommendations?.length > 0 && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.7 }}
					>
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Zap className="w-5 h-5 text-purple-500" />
									Rekomendasi Perbaikan ({analysis.recommendations.length})
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-6">
								{analysis.recommendations.map((rec, index) => (
									<motion.div
										key={rec.id}
										initial={{ opacity: 0, x: -20 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: 0.8 + index * 0.1 }}
										className={`border rounded-xl overflow-hidden ${rec.isImplemented
											? "border-emerald-200 bg-emerald-50/50"
											: "border-gray-200"
											}`}
									>
										<div className="p-6">
											<div className="flex items-start justify-between mb-4">
												<div className="flex items-center gap-3">
													<div className={`w-8 h-8 rounded-full flex items-center justify-center ${rec.isImplemented ? "bg-emerald-100" : "bg-purple-100"
														}`}>
														{rec.isImplemented ? (
															<CheckCircle2 className="w-5 h-5 text-emerald-600" />
														) : (
															<span className="text-sm font-bold text-purple-600">
																#{rec.priority}
															</span>
														)}
													</div>
													<div>
														<h4 className={`font-semibold ${rec.isImplemented ? "text-emerald-700" : "text-gray-900"
															}`}>
															{rec.title}
														</h4>
														<span className="text-sm text-gray-500 capitalize">
															{rec.category}
														</span>
													</div>
												</div>
												<div className="flex gap-2">
													<span
														className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactStyles(
															rec.expectedImpact
														)}`}
													>
														Impact: {rec.expectedImpact}
													</span>
													<span
														className={`px-2 py-1 rounded-full text-xs font-medium ${getEffortStyles(
															rec.estimatedEffort
														)}`}
													>
														Effort: {rec.estimatedEffort}
													</span>
												</div>
											</div>

											<p className="text-gray-600 mb-4">{rec.description}</p>

											{rec.actionSteps?.length > 0 && (
												<div className="bg-gray-50 rounded-xl p-4">
													<h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
														<CheckCircle2 className="w-4 h-4 text-teal-500" />
														Langkah-langkah:
													</h5>
													<ol className="space-y-2">
														{rec.actionSteps.map((step) => (
															<li
																key={step.order}
																className="flex items-start gap-3"
															>
																<span className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center shrink-0 text-sm font-medium text-teal-600">
																	{step.order}
																</span>
																<span className="text-gray-700">{step.action}</span>
															</li>
														))}
													</ol>
												</div>
											)}

											<div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
												<div className="flex items-center gap-2 text-gray-500">
													<Clock className="w-4 h-4" />
													<span className="text-sm">
														Estimasi: {rec.estimatedTimeframe || "-"}
													</span>
												</div>
												<label className="flex items-center gap-2 cursor-pointer">
													<input
														type="checkbox"
														checked={rec.isImplemented}
														onChange={() => handleToggleImplemented(rec)}
														disabled={updatingRec === rec.id}
														className="w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 disabled:opacity-50"
													/>
													<span className="text-sm text-gray-600">
														{updatingRec === rec.id ? "Menyimpan..." : "Tandai sudah diimplementasi"}
													</span>
												</label>
											</div>
										</div>
									</motion.div>
								))}
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* Actions */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 1 }}
					className="flex flex-col sm:flex-row gap-4 justify-center"
				>
					<Link href="/process-input/new">
						<Button size="lg" rightIcon={<ChevronRight className="w-5 h-5" />}>
							Input Data Periode Berikutnya
						</Button>
					</Link>
					<Link href="/analysis/history">
						<Button variant="secondary" size="lg">
							Lihat Riwayat Analisis
						</Button>
					</Link>
				</motion.div>
			</div>
		</DashboardLayout>
	);
}
