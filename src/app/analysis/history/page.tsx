"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton, Badge } from "@/components/ui/common";
import { api } from "@/services/api";
import { AnalysisResult } from "@/types";
import {
	ArrowLeft,
	ArrowRight,
	ChevronLeft,
	ChevronRight,
	Calendar,
	TrendingUp,
	TrendingDown,
	Eye,
	FileBarChart,
	Plus,
} from "lucide-react";

interface HistoryItem extends AnalysisResult {
	periodStart: string;
	periodEnd: string;
}

interface Pagination {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}

export default function AnalysisHistoryPage() {
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [history, setHistory] = useState<HistoryItem[]>([]);
	const [pagination, setPagination] = useState<Pagination>({
		page: 1,
		limit: 10,
		total: 0,
		totalPages: 0,
	});

	useEffect(() => {
		fetchHistory(1);
	}, []);

	const fetchHistory = async (page: number) => {
		setIsLoading(true);
		setError(null);

		try {
			const response = await api.analysis.getHistory({ page, limit: 10 });
			const data = response.data?.data;

			setHistory(data?.items || []);
			setPagination(data?.pagination || pagination);
		} catch (err: unknown) {
			console.error("Error fetching history:", err);
			const error = err as { response?: { status?: number } };
			if (error.response?.status !== 404) {
				setError("Gagal memuat riwayat analisis.");
			}
		} finally {
			setIsLoading(false);
		}
	};

	const getHealthColor = (status: string) => {
		switch (status) {
			case "excellent": return "success";
			case "good": return "success";
			case "stable": return "warning";
			case "warning": return "warning";
			case "critical": return "error";
			default: return "default";
		}
	};

	const getHealthLabel = (status: string) => {
		switch (status) {
			case "excellent": return "Sangat Baik";
			case "good": return "Baik";
			case "stable": return "Stabil";
			case "warning": return "Perlu Perhatian";
			case "critical": return "Kritis";
			default: return status;
		}
	};

	const formatDate = (date: string) => {
		return new Date(date).toLocaleDateString("id-ID", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	};

	// Loading state
	if (isLoading) {
		return (
			<DashboardLayout>
				<div className="space-y-6">
					<div className="flex items-center gap-4">
						<Skeleton className="h-10 w-10 rounded-lg" />
						<div>
							<Skeleton className="h-8 w-48 mb-2" />
							<Skeleton className="h-5 w-64" />
						</div>
					</div>
					<div className="space-y-4">
						{[1, 2, 3].map((i) => (
							<Card key={i}>
								<CardContent className="p-6">
									<Skeleton className="h-20" />
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</DashboardLayout>
		);
	}

	return (
		<DashboardLayout>
			<div className="space-y-6">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="flex items-center justify-between"
				>
					<div className="flex items-center gap-4">
						<Link href="/dashboard">
							<Button variant="ghost" size="sm" className="p-2">
								<ArrowLeft className="w-5 h-5" />
							</Button>
						</Link>
						<div>
							<h1 className="text-2xl font-bold text-gray-900">Riwayat Analisis</h1>
							<p className="text-gray-600">
								{pagination.total} analisis tersimpan
							</p>
						</div>
					</div>
					<Link href="/process-input/new">
						<Button leftIcon={<Plus className="w-4 h-4" />}>
							Analisis Baru
						</Button>
					</Link>
				</motion.div>

				{/* Error State */}
				{error && (
					<Card variant="error">
						<CardContent className="p-4 flex items-center justify-between">
							<p className="text-red-600">{error}</p>
							<Button size="sm" onClick={() => fetchHistory(pagination.page)}>
								Coba Lagi
							</Button>
						</CardContent>
					</Card>
				)}

				{/* Empty State */}
				{!error && history.length === 0 && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
					>
						<Card className="border-2 border-dashed border-gray-200">
							<CardContent className="py-16 text-center">
								<div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
									<FileBarChart className="w-8 h-8 text-gray-400" />
								</div>
								<h3 className="text-lg font-semibold text-gray-900 mb-2">
									Belum Ada Riwayat Analisis
								</h3>
								<p className="text-gray-600 mb-6 max-w-md mx-auto">
									Mulai input data bisnis Anda untuk mendapatkan analisis pertama.
								</p>
								<Link href="/process-input/new">
									<Button leftIcon={<Plus className="w-5 h-5" />}>
										Input Data Bisnis
									</Button>
								</Link>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* History List */}
				{history.length > 0 && (
					<div className="space-y-4">
						{history.map((item, index) => {
							const prevScore = index < history.length - 1 ? history[index + 1].overallScore : null;
							const scoreDiff = prevScore !== null ? item.overallScore - prevScore : 0;

							return (
								<motion.div
									key={item.id}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: index * 0.05 }}
								>
									<Card hover className="transition-shadow hover:shadow-lg">
										<CardContent className="p-6">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-6">
													{/* Score */}
													<div className="text-center">
														<div className="text-3xl font-bold text-gray-900">
															{item.overallScore.toFixed(1)}
														</div>
														<div className="text-sm text-gray-500">Skor</div>
													</div>

													{/* Divider */}
													<div className="h-12 w-px bg-gray-200" />

													{/* Details */}
													<div>
														<div className="flex items-center gap-3 mb-1">
															<Badge variant={getHealthColor(item.healthStatus) as "success" | "warning" | "error" | "default"}>
																{getHealthLabel(item.healthStatus)}
															</Badge>
															{prevScore !== null && scoreDiff !== 0 && (
																<span className={`flex items-center gap-1 text-sm font-medium ${scoreDiff >= 0 ? "text-emerald-600" : "text-red-600"
																	}`}>
																	{scoreDiff >= 0 ? (
																		<TrendingUp className="w-4 h-4" />
																	) : (
																		<TrendingDown className="w-4 h-4" />
																	)}
																	{scoreDiff >= 0 ? "+" : ""}{scoreDiff.toFixed(1)}
																</span>
															)}
														</div>
														<div className="flex items-center gap-2 text-sm text-gray-600">
															<Calendar className="w-4 h-4" />
															<span>
																{formatDate(item.periodStart)} - {formatDate(item.periodEnd)}
															</span>
														</div>
														<div className="text-xs text-gray-400 mt-1">
															Dianalisis: {formatDate(item.analyzedAt)}
														</div>
													</div>
												</div>

												{/* Action */}
												<Link href={`/analysis?id=${item.id}`}>
													<Button variant="ghost" rightIcon={<Eye className="w-4 h-4" />}>
														Lihat Detail
													</Button>
												</Link>
											</div>

											{/* Category Scores */}
											<div className="mt-4 pt-4 border-t border-gray-100">
												<div className="grid grid-cols-4 gap-4">
													{[
														{ label: "Keuangan", score: item.categoryScores?.financial },
														{ label: "Operasional", score: item.categoryScores?.operational },
														{ label: "Penjualan", score: item.categoryScores?.sales },
														{ label: "Inventori", score: item.categoryScores?.inventory },
													].map((cat) => (
														<div key={cat.label} className="text-center">
															<div className="text-lg font-semibold text-gray-700">
																{cat.score?.toFixed(0) || "-"}
															</div>
															<div className="text-xs text-gray-500">{cat.label}</div>
														</div>
													))}
												</div>
											</div>
										</CardContent>
									</Card>
								</motion.div>
							);
						})}
					</div>
				)}

				{/* Pagination */}
				{pagination.totalPages > 1 && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						className="flex items-center justify-center gap-4 pt-4"
					>
						<Button
							variant="secondary"
							size="sm"
							onClick={() => fetchHistory(pagination.page - 1)}
							disabled={pagination.page <= 1}
							leftIcon={<ChevronLeft className="w-4 h-4" />}
						>
							Sebelumnya
						</Button>
						<span className="text-sm text-gray-600">
							Halaman {pagination.page} dari {pagination.totalPages}
						</span>
						<Button
							variant="secondary"
							size="sm"
							onClick={() => fetchHistory(pagination.page + 1)}
							disabled={pagination.page >= pagination.totalPages}
							rightIcon={<ChevronRight className="w-4 h-4" />}
						>
							Selanjutnya
						</Button>
					</motion.div>
				)}
			</div>
		</DashboardLayout>
	);
}
