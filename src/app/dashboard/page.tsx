"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/common";
import { HealthGauge } from "@/components/charts/health-gauge";
import { CategoryScoresCard } from "@/components/charts/category-scores";
import { useBusinessStore } from "@/stores/business-store";
import { useAuthStore } from "@/stores/auth-store";
import { api } from "@/services/api";
import { AnalysisResult, BusinessProfile, CategoryScores } from "@/types";
import {
	Plus,
	ArrowRight,
	TrendingUp,
	TrendingDown,
	AlertTriangle,
	CheckCircle2,
	Clock,
	FileBarChart,
	RefreshCw,
} from "lucide-react";

interface DashboardData {
	latestAnalysis: AnalysisResult | null;
	previousScore: number | null;
	businessProfile: BusinessProfile | null;
}

export default function DashboardPage() {
	const { user } = useAuthStore();
	const { businessProfile, currentAnalysis, setBusinessProfile, setCurrentAnalysis } = useBusinessStore();

	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [dashboardData, setDashboardData] = useState<DashboardData>({
		latestAnalysis: null,
		previousScore: null,
		businessProfile: null,
	});

	// Fetch dashboard data on mount
	useEffect(() => {
		fetchDashboardData();
	}, []);

	const fetchDashboardData = async () => {
		setIsLoading(true);
		setError(null);

		try {
			// Fetch business profile
			const profileResponse = await api.business.get();
			const profile = profileResponse.data?.data;
			if (profile) {
				setBusinessProfile(profile);
				setDashboardData(prev => ({ ...prev, businessProfile: profile }));
			}

			// Fetch latest analysis
			const historyResponse = await api.analysis.getHistory({ limit: 2 });
			const analyses = historyResponse.data?.data?.items || [];

			if (analyses.length > 0) {
				const latestAnalysis = analyses[0];
				const previousScore = analyses.length > 1 ? analyses[1].overallScore : null;

				setCurrentAnalysis(latestAnalysis);
				setDashboardData(prev => ({
					...prev,
					latestAnalysis,
					previousScore,
				}));
			}
		} catch (err: unknown) {
			console.error("Error fetching dashboard data:", err);
			// Only show error if it's not a 404 (no data yet)
			const error = err as { response?: { status?: number } };
			if (error.response?.status !== 404) {
				setError("Gagal memuat data. Silakan coba lagi.");
			}
		} finally {
			setIsLoading(false);
		}
	};

	const analysis = dashboardData.latestAnalysis || currentAnalysis;
	const hasAnalysis = !!analysis;
	const scoreDiff = analysis && dashboardData.previousScore
		? analysis.overallScore - dashboardData.previousScore
		: 0;

	// Get top 3 priority recommendations
	const topRecommendations = analysis?.recommendations
		?.filter(r => !r.isImplemented)
		?.sort((a, b) => a.priority - b.priority)
		?.slice(0, 3) || [];

	// Loading skeleton
	if (isLoading) {
		return (
			<DashboardLayout>
				<div className="space-y-8">
					<div>
						<Skeleton className="h-8 w-64 mb-2" />
						<Skeleton className="h-5 w-96" />
					</div>
					<div className="grid lg:grid-cols-3 gap-6">
						<Card>
							<CardContent className="p-6">
								<Skeleton className="h-48 w-full" />
							</CardContent>
						</Card>
						<Card>
							<CardContent className="p-6">
								<Skeleton className="h-48 w-full" />
							</CardContent>
						</Card>
						<Card>
							<CardContent className="p-6">
								<Skeleton className="h-48 w-full" />
							</CardContent>
						</Card>
					</div>
				</div>
			</DashboardLayout>
		);
	}

	return (
		<DashboardLayout>
			<div className="space-y-8">
				{/* Welcome Section */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="flex items-center justify-between"
				>
					<div>
						<h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
							Selamat Datang, {user?.fullName?.split(" ")[0] || "User"}! 👋
						</h1>
						<p className="mt-2 text-gray-600">
							Pantau kesehatan bisnis dan lihat rekomendasi perbaikan terbaru.
						</p>
					</div>
					<Button
						variant="ghost"
						size="sm"
						onClick={fetchDashboardData}
						leftIcon={<RefreshCw className="w-4 h-4" />}
					>
						Refresh
					</Button>
				</motion.div>

				{/* Error State */}
				{error && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
					>
						<Card variant="error" className="border-red-200">
							<CardContent className="p-4 flex items-center justify-between">
								<p className="text-red-600">{error}</p>
								<Button size="sm" onClick={fetchDashboardData}>
									Coba Lagi
								</Button>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* Empty State - No Analysis Yet */}
				{!hasAnalysis && !error && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.1 }}
					>
						<Card variant="gradient" className="border-2 border-dashed border-teal-200">
							<div className="text-center py-8">
								<div className="w-16 h-16 mx-auto rounded-2xl bg-teal-100 flex items-center justify-center mb-4">
									<FileBarChart className="w-8 h-8 text-teal-600" />
								</div>
								<h3 className="text-lg font-semibold text-gray-900 mb-2">
									Mulai Analisis Pertama Anda
								</h3>
								<p className="text-gray-600 mb-6 max-w-md mx-auto">
									{!dashboardData.businessProfile
										? "Lengkapi profil bisnis terlebih dahulu, lalu input data proses bisnis Anda."
										: "Input data proses bisnis Anda dan dapatkan insight mendalam dengan AI."}
								</p>
								{!dashboardData.businessProfile ? (
									<Link href="/profile/business">
										<Button leftIcon={<Plus className="w-5 h-5" />}>
											Lengkapi Profil Bisnis
										</Button>
									</Link>
								) : (
									<Link href="/process-input/new">
										<Button leftIcon={<Plus className="w-5 h-5" />}>
											Input Data Bisnis
										</Button>
									</Link>
								)}
							</div>
						</Card>
					</motion.div>
				)}

				{/* Main Dashboard Grid - Has Analysis */}
				{hasAnalysis && (
					<div className="grid lg:grid-cols-3 gap-6">
						{/* Health Score Card */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
						>
							<Card className="h-full">
								<CardHeader>
									<CardTitle>Health Score</CardTitle>
								</CardHeader>
								<CardContent>
									<HealthGauge score={analysis.overallScore} size="md" />
									{dashboardData.previousScore !== null && (
										<div className="mt-4 flex items-center justify-center gap-2">
											{scoreDiff >= 0 ? (
												<TrendingUp className="w-5 h-5 text-emerald-500" />
											) : (
												<TrendingDown className="w-5 h-5 text-red-500" />
											)}
											<span
												className={`font-medium ${scoreDiff >= 0 ? "text-emerald-600" : "text-red-600"
													}`}
											>
												{scoreDiff >= 0 ? "+" : ""}
												{scoreDiff.toFixed(1)} pts
											</span>
											<span className="text-gray-400 text-sm">
												dari analisis sebelumnya
											</span>
										</div>
									)}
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

						{/* Quick Actions */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.3 }}
						>
							<Card className="h-full">
								<CardHeader>
									<CardTitle>Quick Actions</CardTitle>
								</CardHeader>
								<CardContent className="space-y-3">
									<Link href="/process-input/new" className="block">
										<div className="flex items-center gap-3 p-4 rounded-xl bg-teal-50 hover:bg-teal-100 transition-colors">
											<div className="w-10 h-10 rounded-lg bg-teal-500 flex items-center justify-center">
												<Plus className="w-5 h-5 text-white" />
											</div>
											<div className="flex-1">
												<p className="font-medium text-gray-900">Input Data Baru</p>
												<p className="text-sm text-gray-500">
													Periode berikutnya
												</p>
											</div>
											<ArrowRight className="w-5 h-5 text-gray-400" />
										</div>
									</Link>

									<Link href="/analysis/history" className="block">
										<div className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
											<div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
												<Clock className="w-5 h-5 text-gray-600" />
											</div>
											<div className="flex-1">
												<p className="font-medium text-gray-900">
													Lihat Riwayat
												</p>
												<p className="text-sm text-gray-500">
													Analisis sebelumnya
												</p>
											</div>
											<ArrowRight className="w-5 h-5 text-gray-400" />
										</div>
									</Link>
								</CardContent>
							</Card>
						</motion.div>
					</div>
				)}

				{/* Recommendations Section */}
				{hasAnalysis && topRecommendations.length > 0 && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.4 }}
					>
						<Card>
							<CardHeader className="flex flex-row items-center justify-between">
								<CardTitle>Rekomendasi Prioritas</CardTitle>
								<Link href={`/analysis?id=${analysis.id}`}>
									<Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
										Lihat Semua
									</Button>
								</Link>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									{topRecommendations.map((rec, index) => {
										const severity = rec.expectedImpact === "high" ? "high" : rec.expectedImpact === "medium" ? "medium" : "low";
										return (
											<motion.div
												key={rec.id}
												initial={{ opacity: 0, x: -20 }}
												animate={{ opacity: 1, x: 0 }}
												transition={{ delay: 0.5 + index * 0.1 }}
												className="flex items-start gap-4 p-4 rounded-xl bg-gray-50"
											>
												<div
													className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${severity === "high"
														? "bg-red-100"
														: severity === "medium"
															? "bg-amber-100"
															: "bg-teal-100"
														}`}
												>
													{severity === "high" ? (
														<AlertTriangle className="w-5 h-5 text-red-600" />
													) : (
														<CheckCircle2
															className={`w-5 h-5 ${severity === "medium"
																? "text-amber-600"
																: "text-teal-600"
																}`}
														/>
													)}
												</div>
												<div className="flex-1 min-w-0">
													<div className="flex items-center gap-2 mb-1">
														<span
															className={`px-2 py-0.5 rounded-full text-xs font-medium ${severity === "high"
																? "bg-red-100 text-red-700"
																: severity === "medium"
																	? "bg-amber-100 text-amber-700"
																	: "bg-teal-100 text-teal-700"
																}`}
														>
															Priority {rec.priority}
														</span>
														<span className="text-xs text-gray-400 capitalize">
															{rec.category}
														</span>
													</div>
													<h4 className="font-medium text-gray-900">{rec.title}</h4>
													<p className="text-sm text-gray-500 mt-1 line-clamp-2">
														{rec.description}
													</p>
												</div>
												<Link href={`/analysis?id=${analysis.id}`}>
													<Button variant="ghost" size="sm">
														Detail
													</Button>
												</Link>
											</motion.div>
										);
									})}
								</div>
							</CardContent>
						</Card>
					</motion.div>
				)}
			</div>
		</DashboardLayout>
	);
}
