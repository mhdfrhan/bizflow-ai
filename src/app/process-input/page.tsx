"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton, Badge } from "@/components/ui/common";
import { api } from "@/services/api";
import {
	Plus,
	FileInput,
	Calendar,
	Clock,
	CheckCircle2,
	AlertCircle,
	Loader2,
	Eye,
	Trash2,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";

interface ProcessInput {
	id: string;
	periodStart: string;
	periodEnd: string;
	periodType: string;
	status: "draft" | "submitted" | "processing" | "analyzed" | "failed";
	createdAt: string;
	updatedAt: string;
}

interface Pagination {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}

export default function ProcessInputListPage() {
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [inputs, setInputs] = useState<ProcessInput[]>([]);
	const [pagination, setPagination] = useState<Pagination>({
		page: 1,
		limit: 10,
		total: 0,
		totalPages: 0,
	});

	useEffect(() => {
		fetchInputs(1);
	}, []);

	const fetchInputs = async (page: number) => {
		setIsLoading(true);
		setError(null);

		try {
			const response = await api.process.list({ page, limit: 10 });
			const data = response.data?.data;

			setInputs(data?.items || []);
			setPagination(data?.pagination || pagination);
		} catch (err: unknown) {
			console.error("Error fetching inputs:", err);
			const error = err as { response?: { status?: number } };
			if (error.response?.status !== 404) {
				setError("Gagal memuat data.");
			}
		} finally {
			setIsLoading(false);
		}
	};

	const handleDelete = async (id: string) => {
		if (!confirm("Yakin ingin menghapus data ini?")) return;

		try {
			await api.process.delete(id);
			fetchInputs(pagination.page);
		} catch (err) {
			console.error("Error deleting:", err);
			alert("Gagal menghapus data.");
		}
	};

	const getStatusConfig = (status: string) => {
		switch (status) {
			case "draft":
				return { label: "Draft", variant: "default" as const, icon: FileInput };
			case "submitted":
				return { label: "Dikirim", variant: "info" as const, icon: Clock };
			case "processing":
				return { label: "Diproses", variant: "warning" as const, icon: Loader2 };
			case "analyzed":
				return { label: "Selesai", variant: "success" as const, icon: CheckCircle2 };
			case "failed":
				return { label: "Gagal", variant: "error" as const, icon: AlertCircle };
			default:
				return { label: status, variant: "default" as const, icon: FileInput };
		}
	};

	const formatDate = (date: string) => {
		return new Date(date).toLocaleDateString("id-ID", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	};

	const getPeriodTypeLabel = (type: string) => {
		switch (type) {
			case "weekly": return "Mingguan";
			case "monthly": return "Bulanan";
			case "quarterly": return "Kuartalan";
			default: return type;
		}
	};

	// Loading state
	if (isLoading) {
		return (
			<DashboardLayout>
				<div className="space-y-6">
					<div className="flex items-center justify-between">
						<Skeleton className="h-8 w-48" />
						<Skeleton className="h-10 w-36" />
					</div>
					<div className="space-y-4">
						{[1, 2, 3].map((i) => (
							<Card key={i}>
								<CardContent className="p-6">
									<Skeleton className="h-16" />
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
					<div>
						<h1 className="text-2xl font-bold text-gray-900">Data Proses Bisnis</h1>
						<p className="text-gray-600">
							Kelola data input untuk analisis AI
						</p>
					</div>
					<Link href="/process-input/new">
						<Button leftIcon={<Plus className="w-4 h-4" />}>
							Input Data Baru
						</Button>
					</Link>
				</motion.div>

				{/* Error State */}
				{error && (
					<Card variant="error">
						<CardContent className="p-4 flex items-center justify-between">
							<p className="text-red-600">{error}</p>
							<Button size="sm" onClick={() => fetchInputs(pagination.page)}>
								Coba Lagi
							</Button>
						</CardContent>
					</Card>
				)}

				{/* Empty State */}
				{!error && inputs.length === 0 && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
					>
						<Card className="border-2 border-dashed border-gray-200">
							<CardContent className="py-16 text-center">
								<div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
									<FileInput className="w-8 h-8 text-gray-400" />
								</div>
								<h3 className="text-lg font-semibold text-gray-900 mb-2">
									Belum Ada Data
								</h3>
								<p className="text-gray-600 mb-6 max-w-md mx-auto">
									Mulai input data proses bisnis Anda untuk dianalisis oleh AI.
								</p>
								<Link href="/process-input/new">
									<Button leftIcon={<Plus className="w-5 h-5" />}>
										Input Data Pertama
									</Button>
								</Link>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* Input List */}
				{inputs.length > 0 && (
					<div className="space-y-4">
						{inputs.map((input, index) => {
							const statusConfig = getStatusConfig(input.status);
							const StatusIcon = statusConfig.icon;

							return (
								<motion.div
									key={input.id}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: index * 0.05 }}
								>
									<Card hover className="transition-shadow hover:shadow-lg">
										<CardContent className="p-6">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-6">
													{/* Status Icon */}
													<div className={`w-12 h-12 rounded-xl flex items-center justify-center ${input.status === "analyzed" ? "bg-emerald-100" :
															input.status === "processing" ? "bg-amber-100" :
																input.status === "failed" ? "bg-red-100" :
																	"bg-gray-100"
														}`}>
														<StatusIcon className={`w-6 h-6 ${input.status === "analyzed" ? "text-emerald-600" :
																input.status === "processing" ? "text-amber-600 animate-spin" :
																	input.status === "failed" ? "text-red-600" :
																		"text-gray-600"
															}`} />
													</div>

													{/* Details */}
													<div>
														<div className="flex items-center gap-3 mb-1">
															<span className="font-semibold text-gray-900">
																{formatDate(input.periodStart)} - {formatDate(input.periodEnd)}
															</span>
															<Badge variant={statusConfig.variant}>
																{statusConfig.label}
															</Badge>
														</div>
														<div className="flex items-center gap-4 text-sm text-gray-500">
															<span className="flex items-center gap-1">
																<Calendar className="w-4 h-4" />
																{getPeriodTypeLabel(input.periodType)}
															</span>
															<span className="flex items-center gap-1">
																<Clock className="w-4 h-4" />
																Dibuat: {formatDate(input.createdAt)}
															</span>
														</div>
													</div>
												</div>

												{/* Actions */}
												<div className="flex items-center gap-2">
													{input.status === "analyzed" && (
														<Link href={`/analysis?id=${input.id}`}>
															<Button variant="ghost" size="sm" leftIcon={<Eye className="w-4 h-4" />}>
																Lihat Hasil
															</Button>
														</Link>
													)}
													{input.status === "draft" && (
														<Button
															variant="ghost"
															size="sm"
															className="text-red-600 hover:text-red-700 hover:bg-red-50"
															onClick={() => handleDelete(input.id)}
															leftIcon={<Trash2 className="w-4 h-4" />}
														>
															Hapus
														</Button>
													)}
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
							onClick={() => fetchInputs(pagination.page - 1)}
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
							onClick={() => fetchInputs(pagination.page + 1)}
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
