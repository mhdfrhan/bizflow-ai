"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { api } from "@/services/api";
import {
	ChevronLeft,
	ChevronRight,
	Check,
	Calendar,
	DollarSign,
	Cog,
	ShoppingCart,
	Package,
	Save,
	Send,
} from "lucide-react";

const steps = [
	{ id: "period", title: "Periode", icon: Calendar },
	{ id: "financial", title: "Keuangan", icon: DollarSign },
	{ id: "operational", title: "Operasional", icon: Cog },
	{ id: "sales", title: "Penjualan", icon: ShoppingCart },
	{ id: "inventory", title: "Inventori", icon: Package },
	{ id: "review", title: "Review", icon: Check },
];

const periodTypeOptions = [
	{ value: "weekly", label: "Mingguan" },
	{ value: "monthly", label: "Bulanan" },
	{ value: "quarterly", label: "Kuartalan" },
];

interface FormData {
	periodStart: string;
	periodEnd: string;
	periodType: string;
	notes: string;
	financial: {
		totalRevenue: string;
		totalExpense: string;
		costOfGoodsSold: string;
		operatingCost: string;
		cashBalance: string;
	};
	operational: {
		productionOutput: string;
		productionTarget: string;
		defectUnits: string;
		downtimeHours: string;
		onTimeDeliveries: string;
		totalDeliveries: string;
	};
	sales: {
		totalTransactions: string;
		newCustomers: string;
		returningCustomers: string;
		cancelledOrders: string;
		totalOrders: string;
	};
	inventory: {
		beginningStock: string;
		endingStock: string;
		stockPurchases: string;
		stockoutCount: string;
	};
}

const initialFormData: FormData = {
	periodStart: "",
	periodEnd: "",
	periodType: "monthly",
	notes: "",
	financial: {
		totalRevenue: "",
		totalExpense: "",
		costOfGoodsSold: "",
		operatingCost: "",
		cashBalance: "",
	},
	operational: {
		productionOutput: "",
		productionTarget: "",
		defectUnits: "",
		downtimeHours: "",
		onTimeDeliveries: "",
		totalDeliveries: "",
	},
	sales: {
		totalTransactions: "",
		newCustomers: "",
		returningCustomers: "",
		cancelledOrders: "",
		totalOrders: "",
	},
	inventory: {
		beginningStock: "",
		endingStock: "",
		stockPurchases: "",
		stockoutCount: "",
	},
};

export default function NewProcessInputPage() {
	const [currentStep, setCurrentStep] = useState(0);
	const [formData, setFormData] = useState<FormData>(initialFormData);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const router = useRouter();

	const updateFormData = (
		section: keyof FormData,
		field: string,
		value: string
	) => {
		setError(null); // Clear global error on input
		if (typeof formData[section] === "object") {
			setFormData((prev) => ({
				...prev,
				[section]: {
					...(prev[section] as Record<string, string>),
					[field]: value,
				},
			}));
		} else {
			setFormData((prev) => ({ ...prev, [section]: value }));
		}
	};

	const validateStep = (stepIndex: number): boolean => {
		switch (stepIndex) {
			case 0: // Period
				if (!formData.periodStart || !formData.periodEnd) {
					setError("Tanggal mulai dan tanggal akhir wajib diisi.");
					return false;
				}
				if (new Date(formData.periodStart) > new Date(formData.periodEnd)) {
					setError("Tanggal mulai tidak boleh lebih besar dari tanggal akhir.");
					return false;
				}
				return true;
			case 1: // Financial
				if (!formData.financial.totalRevenue || !formData.financial.totalExpense) {
					setError("Total Pendapatan dan Total Pengeluaran wajib diisi.");
					return false;
				}
				return true;
			case 2: // Operational
				if (!formData.operational.productionOutput || !formData.operational.productionTarget) {
					setError("Output Produksi dan Target Produksi wajib diisi.");
					return false;
				}
				return true;
			case 3: // Sales
				if (!formData.sales.totalTransactions) {
					setError("Total Transaksi wajib diisi.");
					return false;
				}
				return true;
			case 4: // Inventory
				if (!formData.inventory.endingStock) {
					setError("Nilai Stok Akhir wajib diisi.");
					return false;
				}
				return true;
			default:
				return true;
		}
	};

	const handleNext = () => {
		if (validateStep(currentStep)) {
			if (currentStep < steps.length - 1) {
				setCurrentStep((prev) => prev + 1);
				setError(null);
			}
		}
	};

	const handlePrev = () => {
		if (currentStep > 0) {
			setCurrentStep((prev) => prev - 1);
		}
	};

	const prepareDetails = () => {
		const details: Array<{
			category: string;
			metricName: string;
			metricValue: number;
			metricUnit: string;
		}> = [];

		// Financial
		if (formData.financial.totalRevenue) {
			details.push({
				category: "financial",
				metricName: "total_revenue",
				metricValue: parseFloat(formData.financial.totalRevenue),
				metricUnit: "IDR",
			});
		}
		if (formData.financial.totalExpense) {
			details.push({
				category: "financial",
				metricName: "total_expense",
				metricValue: parseFloat(formData.financial.totalExpense),
				metricUnit: "IDR",
			});
		}
		if (formData.financial.costOfGoodsSold) {
			details.push({
				category: "financial",
				metricName: "cost_of_goods_sold",
				metricValue: parseFloat(formData.financial.costOfGoodsSold),
				metricUnit: "IDR",
			});
		}

		// Operational
		if (formData.operational.productionOutput) {
			details.push({
				category: "operational",
				metricName: "production_output_units",
				metricValue: parseFloat(formData.operational.productionOutput),
				metricUnit: "units",
			});
		}
		if (formData.operational.productionTarget) {
			details.push({
				category: "operational",
				metricName: "production_target_units",
				metricValue: parseFloat(formData.operational.productionTarget),
				metricUnit: "units",
			});
		}

		// Sales
		if (formData.sales.totalTransactions) {
			details.push({
				category: "sales",
				metricName: "total_transactions",
				metricValue: parseFloat(formData.sales.totalTransactions),
				metricUnit: "transactions",
			});
		}
		if (formData.sales.newCustomers) {
			details.push({
				category: "sales",
				metricName: "new_customers",
				metricValue: parseFloat(formData.sales.newCustomers),
				metricUnit: "customers",
			});
		}

		// Inventory
		if (formData.inventory.beginningStock) {
			details.push({
				category: "inventory",
				metricName: "beginning_stock_value",
				metricValue: parseFloat(formData.inventory.beginningStock),
				metricUnit: "IDR",
			});
		}
		if (formData.inventory.endingStock) {
			details.push({
				category: "inventory",
				metricName: "ending_stock_value",
				metricValue: parseFloat(formData.inventory.endingStock),
				metricUnit: "IDR",
			});
		}

		return details;
	};

	const handleSubmit = async (submitForAnalysis: boolean) => {
		if (!validateStep(currentStep)) return;

		setIsLoading(true);
		setError(null);

		try {
			const payload = {
				periodStart: formData.periodStart,
				periodEnd: formData.periodEnd,
				periodType: formData.periodType,
				notes: formData.notes,
				details: prepareDetails(),
				submitForAnalysis,
			};

			const response = await api.process.create(payload);

			if (submitForAnalysis) {
				// Trigger analysis
				await api.analysis.trigger(response.data.data.id);
				router.push(`/analysis?id=${response.data.data.id}`);
			} else {
				router.push("/process-input");
			}
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setError(
				error.response?.data?.error?.message ||
				"Gagal menyimpan data. Silakan coba lagi."
			);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<DashboardLayout>
			<div className="max-w-4xl mx-auto">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
				>
					<h1 className="text-2xl font-bold text-gray-900 mb-2">
						Input Data Proses Bisnis
					</h1>
					<p className="text-gray-600 mb-8">
						Masukkan data bisnis Anda untuk dianalisis oleh AI
					</p>

					{/* Progress Steps */}
					<div className="mb-8">
						<div className="flex items-center justify-between">
							{steps.map((step, index) => (
								<React.Fragment key={step.id}>
									<button
										onClick={() => index <= currentStep && setCurrentStep(index)}
										className={`flex flex-col items-center ${index <= currentStep ? "cursor-pointer" : "cursor-not-allowed"
											}`}
										disabled={index > currentStep}
									>
										<div
											className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all ${index < currentStep
												? "bg-teal-500 text-white"
												: index === currentStep
													? "bg-teal-100 text-teal-600 ring-2 ring-teal-500"
													: "bg-gray-100 text-gray-400"
												}`}
										>
											{index < currentStep ? (
												<Check className="w-5 h-5" />
											) : (
												<step.icon className="w-5 h-5" />
											)}
										</div>
										<span
											className={`text-xs font-medium hidden sm:block ${index === currentStep
												? "text-teal-600"
												: "text-gray-500"
												}`}
										>
											{step.title}
										</span>
									</button>
									{index < steps.length - 1 && (
										<div
											className={`flex-1 h-1 mx-2 rounded ${index < currentStep ? "bg-teal-500" : "bg-gray-200"
												}`}
										/>
									)}
								</React.Fragment>
							))}
						</div>
					</div>

					{error && (
						<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
							{error}
						</div>
					)}

					{/* Step Content */}
					<AnimatePresence mode="wait">
						<motion.div
							key={currentStep}
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -20 }}
							transition={{ duration: 0.2 }}
						>
							{currentStep === 0 && (
								<Card>
									<CardHeader>
										<CardTitle>Periode Data</CardTitle>
									</CardHeader>
									<CardContent className="space-y-6">
										<Select
											label="Tipe Periode"
											options={periodTypeOptions}
											value={formData.periodType}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													periodType: e.target.value,
												}))
											}
										/>
										<div className="grid md:grid-cols-2 gap-6">
											<Input
												label="Tanggal Mulai *"
												type="date"
												value={formData.periodStart}
												onChange={(e) =>
													setFormData((prev) => ({
														...prev,
														periodStart: e.target.value,
													}))
												}
											/>
											<Input
												label="Tanggal Akhir *"
												type="date"
												value={formData.periodEnd}
												onChange={(e) =>
													setFormData((prev) => ({
														...prev,
														periodEnd: e.target.value,
													}))
												}
											/>
										</div>
										<Textarea
											label="Catatan (Opsional)"
											placeholder="Catatan tambahan untuk periode ini..."
											value={formData.notes}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													notes: e.target.value,
												}))
											}
										/>
									</CardContent>
								</Card>
							)}

							{currentStep === 1 && (
								<Card>
									<CardHeader>
										<CardTitle>Data Keuangan</CardTitle>
									</CardHeader>
									<CardContent className="grid md:grid-cols-2 gap-6">
										<Input
											label="Total Pendapatan (Rp) *"
											type="number"
											placeholder="0"
											info="Total seluruh pemasukan bisnis Anda dari penjualan atau jasa dalam periode ini."
											value={formData.financial.totalRevenue}
											onChange={(e) =>
												updateFormData("financial", "totalRevenue", e.target.value)
											}
										/>
										<Input
											label="Total Pengeluaran (Rp) *"
											type="number"
											placeholder="0"
											info="Total seluruh biaya yang dikeluarkan untuk menjalankan bisnis, termasuk HPP dan biaya operasional."
											value={formData.financial.totalExpense}
											onChange={(e) =>
												updateFormData("financial", "totalExpense", e.target.value)
											}
										/>
										<Input
											label="HPP / COGS (Rp)"
											type="number"
											placeholder="0"
											helperText="Harga Pokok Penjualan"
											info="Biaya langsung yang timbul dari produksi barang yang dijual atau biaya perolehan stok yang terjual."
											value={formData.financial.costOfGoodsSold}
											onChange={(e) =>
												updateFormData(
													"financial",
													"costOfGoodsSold",
													e.target.value
												)
											}
										/>
										<Input
											label="Biaya Operasional (Rp)"
											type="number"
											placeholder="0"
											info="Biaya tidak langsung untuk menjalankan bisnis seperti gaji, sewa, listrik, dan pemasaran."
											value={formData.financial.operatingCost}
											onChange={(e) =>
												updateFormData("financial", "operatingCost", e.target.value)
											}
										/>
										<Input
											label="Saldo Kas Akhir (Rp)"
											type="number"
											placeholder="0"
											info="Total uang tunai atau saldo bank yang tersedia di akhir periode ini."
											value={formData.financial.cashBalance}
											onChange={(e) =>
												updateFormData("financial", "cashBalance", e.target.value)
											}
										/>
									</CardContent>
								</Card>
							)}

							{currentStep === 2 && (
								<Card>
									<CardHeader>
										<CardTitle>Data Operasional</CardTitle>
									</CardHeader>
									<CardContent className="grid md:grid-cols-2 gap-6">
										<Input
											label="Output Produksi (unit) *"
											type="number"
											placeholder="0"
											info="Jumlah total unit produk yang berhasil diselesaikan selama periode ini."
											value={formData.operational.productionOutput}
											onChange={(e) =>
												updateFormData(
													"operational",
													"productionOutput",
													e.target.value
												)
											}
										/>
										<Input
											label="Target Produksi (unit) *"
											type="number"
											placeholder="0"
											info="Target jumlah unit yang seharusnya diproduksi dalam periode ini."
											value={formData.operational.productionTarget}
											onChange={(e) =>
												updateFormData(
													"operational",
													"productionTarget",
													e.target.value
												)
											}
										/>
										<Input
											label="Unit Cacat/Defect"
											type="number"
											placeholder="0"
											info="Jumlah unit yang tidak memenuhi standar kualitas (reject/cacat)."
											value={formData.operational.defectUnits}
											onChange={(e) =>
												updateFormData("operational", "defectUnits", e.target.value)
											}
										/>
										<Input
											label="Jam Downtime"
											type="number"
											placeholder="0"
											info="Total waktu (dalam jam) di mana proses produksi terhenti karena masalah teknis atau operasional."
											value={formData.operational.downtimeHours}
											onChange={(e) =>
												updateFormData(
													"operational",
													"downtimeHours",
													e.target.value
												)
											}
										/>
										<Input
											label="Pengiriman Tepat Waktu"
											type="number"
											placeholder="0"
											info="Jumlah pengiriman yang sampai ke pelanggan sesuai dengan jadwal yang dijanjikan."
											value={formData.operational.onTimeDeliveries}
											onChange={(e) =>
												updateFormData(
													"operational",
													"onTimeDeliveries",
													e.target.value
												)
											}
										/>
										<Input
											label="Total Pengiriman"
											type="number"
											placeholder="0"
											info="Total seluruh pengiriman yang dilakukan ke pelanggan dalam periode ini."
											value={formData.operational.totalDeliveries}
											onChange={(e) =>
												updateFormData(
													"operational",
													"totalDeliveries",
													e.target.value
												)
											}
										/>
									</CardContent>
								</Card>
							)}

							{currentStep === 3 && (
								<Card>
									<CardHeader>
										<CardTitle>Data Penjualan</CardTitle>
									</CardHeader>
									<CardContent className="grid md:grid-cols-2 gap-6">
										<Input
											label="Total Transaksi *"
											type="number"
											placeholder="0"
											info="Jumlah total nota atau invoice penjualan yang berhasil diselesaikan."
											value={formData.sales.totalTransactions}
											onChange={(e) =>
												updateFormData("sales", "totalTransactions", e.target.value)
											}
										/>
										<Input
											label="Pelanggan Baru"
											type="number"
											placeholder="0"
											info="Jumlah pelanggan yang baru pertama kali melakukan transaksi dengan bisnis Anda."
											value={formData.sales.newCustomers}
											onChange={(e) =>
												updateFormData("sales", "newCustomers", e.target.value)
											}
										/>
										<Input
											label="Pelanggan Kembali"
											type="number"
											placeholder="0"
											info="Jumlah pelanggan lama yang melakukan transaksi kembali (repeat order)."
											value={formData.sales.returningCustomers}
											onChange={(e) =>
												updateFormData(
													"sales",
													"returningCustomers",
													e.target.value
												)
											}
										/>
										<Input
											label="Order Dibatalkan"
											type="number"
											placeholder="0"
											info="Jumlah pesanan yang dibatalkan oleh pelanggan atau oleh sistem."
											value={formData.sales.cancelledOrders}
											onChange={(e) =>
												updateFormData("sales", "cancelledOrders", e.target.value)
											}
										/>
										<Input
											label="Total Order"
											type="number"
											placeholder="0"
											info="Total seluruh pesanan yang masuk, baik itu selesai maupun dibatalkan."
											value={formData.sales.totalOrders}
											onChange={(e) =>
												updateFormData("sales", "totalOrders", e.target.value)
											}
										/>
									</CardContent>
								</Card>
							)}

							{currentStep === 4 && (
								<Card>
									<CardHeader>
										<CardTitle>Data Inventori</CardTitle>
									</CardHeader>
									<CardContent className="grid md:grid-cols-2 gap-6">
										<Input
											label="Nilai Stok Awal (Rp)"
											type="number"
											placeholder="0"
											info="Total nilai moneter dari stok barang yang Anda miliki di awal periode ini."
											value={formData.inventory.beginningStock}
											onChange={(e) =>
												updateFormData("inventory", "beginningStock", e.target.value)
											}
										/>
										<Input
											label="Nilai Stok Akhir (Rp) *"
											type="number"
											placeholder="0"
											info="Total nilai moneter dari stok barang yang tersisa di akhir periode ini."
											value={formData.inventory.endingStock}
											onChange={(e) =>
												updateFormData("inventory", "endingStock", e.target.value)
											}
										/>
										<Input
											label="Pembelian Stok (Rp)"
											type="number"
											placeholder="0"
											info="Total nilai pembelian barang atau bahan baku untuk stok selama periode ini."
											value={formData.inventory.stockPurchases}
											onChange={(e) =>
												updateFormData(
													"inventory",
													"stockPurchases",
													e.target.value
												)
											}
										/>
										<Input
											label="Frekuensi Kehabisan Stok"
											type="number"
											placeholder="0"
											helperText="Berapa kali kehabisan stok dalam periode ini"
											info="Jumlah kejadian di mana pesanan pelanggan tidak dapat dipenuhi karena stok kosong."
											value={formData.inventory.stockoutCount}
											onChange={(e) =>
												updateFormData("inventory", "stockoutCount", e.target.value)
											}
										/>
									</CardContent>
								</Card>
							)}

							{currentStep === 5 && (
								<Card>
									<CardHeader>
										<CardTitle>Review Data</CardTitle>
									</CardHeader>
									<CardContent className="space-y-6">
										<div className="p-4 bg-teal-50 rounded-xl">
											<h4 className="font-medium text-teal-800 mb-2">
												Periode: {formData.periodStart} - {formData.periodEnd}
											</h4>
											<p className="text-sm text-teal-600">
												Tipe: {formData.periodType}
											</p>
										</div>

										<div className="grid md:grid-cols-2 gap-4">
											<div className="p-4 bg-gray-50 rounded-xl">
												<h5 className="font-medium text-gray-900 mb-2">
													Keuangan
												</h5>
												<p className="text-sm text-gray-600">
													Pendapatan: Rp {formData.financial.totalRevenue || 0}
												</p>
												<p className="text-sm text-gray-600">
													Pengeluaran: Rp {formData.financial.totalExpense || 0}
												</p>
											</div>
											<div className="p-4 bg-gray-50 rounded-xl">
												<h5 className="font-medium text-gray-900 mb-2">
													Operasional
												</h5>
												<p className="text-sm text-gray-600">
													Output: {formData.operational.productionOutput || 0} unit
												</p>
												<p className="text-sm text-gray-600">
													Target: {formData.operational.productionTarget || 0} unit
												</p>
											</div>
											<div className="p-4 bg-gray-50 rounded-xl">
												<h5 className="font-medium text-gray-900 mb-2">
													Penjualan
												</h5>
												<p className="text-sm text-gray-600">
													Transaksi: {formData.sales.totalTransactions || 0}
												</p>
												<p className="text-sm text-gray-600">
													Pelanggan Baru: {formData.sales.newCustomers || 0}
												</p>
											</div>
											<div className="p-4 bg-gray-50 rounded-xl">
												<h5 className="font-medium text-gray-900 mb-2">
													Inventori
												</h5>
												<p className="text-sm text-gray-600">
													Stok Akhir: Rp {formData.inventory.endingStock || 0}
												</p>
												<p className="text-sm text-gray-600">
													Stockout: {formData.inventory.stockoutCount || 0}x
												</p>
											</div>
										</div>
									</CardContent>
								</Card>
							)}
						</motion.div>
					</AnimatePresence>

					{/* Navigation Buttons */}
					<div className="flex justify-between mt-8">
						<Button
							variant="secondary"
							onClick={handlePrev}
							disabled={currentStep === 0}
							leftIcon={<ChevronLeft className="w-5 h-5" />}
						>
							Sebelumnya
						</Button>

						{currentStep < steps.length - 1 ? (
							<Button
								onClick={handleNext}
								rightIcon={<ChevronRight className="w-5 h-5" />}
							>
								Selanjutnya
							</Button>
						) : (
							<div className="flex gap-3">
								<Button
									variant="secondary"
									onClick={() => handleSubmit(false)}
									isLoading={isLoading}
									leftIcon={<Save className="w-5 h-5" />}
								>
									Simpan Draft
								</Button>
								<Button
									onClick={() => handleSubmit(true)}
									isLoading={isLoading}
									leftIcon={<Send className="w-5 h-5" />}
								>
									Analisis Sekarang
								</Button>
							</div>
						)}
					</div>
				</motion.div>
			</div>
		</DashboardLayout>
	);
}
