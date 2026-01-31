"use client";

import React from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	CheckSquare,
	DollarSign,
	ShoppingCart,
	Lightbulb,
	HelpCircle,
	ArrowRight,
	Calendar,
	PlayCircle
} from "lucide-react";

export default function ExamplesGuidePage() {
	const steps = [
		{
			title: "Pilih Periode Laporan",
			desc: "Pilih rentang waktu data yang ingin dianalisis (misal: Bulanan). Masukkan tanggal mulai dan selesai sesuai buku kas Anda.",
			icon: Calendar,
			color: "bg-blue-100 text-blue-600"
		},
		{
			title: "Isi Seluruh Kategori",
			desc: "Masukkan data mulai dari Keuangan, Operasional, hingga Persediaan. Gunakan angka nol jika data tersebut tidak ada atau tidak relevan.",
			icon: CheckSquare,
			color: "bg-purple-100 text-purple-600"
		},
		{
			title: "Dapatkan Hasil Analisis",
			desc: "Klik 'Analisis Sekarang' dan AI akan memproses skor kesehatan bisnis Anda dalam hitungan detik.",
			icon: PlayCircle,
			color: "bg-teal-100 text-teal-600"
		}
	];

	return (
		<DashboardLayout>
			<div className="max-w-5xl mx-auto space-y-12 pb-20">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="text-center space-y-4"
				>
					<h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
						Contoh & Langkah Penggunaan
					</h1>
					<p className="text-lg text-gray-600 max-w-2xl mx-auto">
						Ikuti langkah-langkah di bawah ini untuk memulai analisis bisnis Anda dengan benar.
					</p>
				</motion.div>

				{/* Steps Visual */}
				<div className="relative">
					<div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-100 hidden md:block -z-10" />
					<div className="grid md:grid-cols-3 gap-8">
						{steps.map((step, i) => (
							<motion.div
								key={i}
								initial={{ opacity: 0, scale: 0.9 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ delay: i * 0.1 }}
								className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-center space-y-4"
							>
								<div className={`w-16 h-16 ${step.color} rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-gray-100`}>
									<step.icon className="w-8 h-8" />
								</div>
								<h3 className="font-bold text-gray-900">{step.title}</h3>
								<p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
							</motion.div>
						))}
					</div>
				</div>

				{/* Study Case: Bakso Business */}
				<div className="space-y-6">
					<h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
						<Lightbulb className="w-6 h-6 text-amber-500" />
						Studi Kasus: Warung Bakso "Maknyus"
					</h2>
					<Card className="border-none shadow-xl overflow-hidden bg-slate-900 text-white">
						<CardContent className="p-0">
							<div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
								<div className="p-8 space-y-6">
									<h3 className="text-xl font-bold flex items-center gap-2 text-teal-400">
										<DollarSign className="w-5 h-5" />
										Data Keuangan Sebulan
									</h3>
									<div className="space-y-4">
										{[
											{ label: "Pendapatan kotor", val: "Rp 15.000.000", note: "Total omzet dapet dari jualan bakso & minuman." },
											{ label: "HPP / Bahan baku", val: "Rp 6.000.000", note: "Beli daging, mie, sawi, cabe sebulan." },
											{ label: "Operasional", val: "Rp 3.000.000", note: "Sewa lapak, gas, dan bayar 1 asisten." },
										].map((item, i) => (
											<div key={i} className="flex flex-col border-b border-slate-800 pb-4 last:border-0">
												<div className="flex justify-between items-center mb-1">
													<span className="text-slate-400 text-sm">{item.label}</span>
													<span className="font-bold text-emerald-400 font-mono">{item.val}</span>
												</div>
												<p className="text-xs text-slate-500 italic">{item.note}</p>
											</div>
										))}
									</div>
								</div>
								<div className="p-8 space-y-6">
									<h3 className="text-xl font-bold flex items-center gap-2 text-purple-400">
										<ShoppingCart className="w-5 h-5" />
										Data Penjualan Sebulan
									</h3>
									<div className="space-y-4">
										{[
											{ label: "Total Transaksi", val: "300 porsi", note: "Jumlah total pesanan pelanggan." },
											{ label: "Pelanggan Baru", val: "40 orang", note: "Orang baru yang mampir karena promo IG." },
											{ label: "Pelanggan Loyal", val: "150 orang", note: "Langganan yang balik lagi minimal 2x." },
										].map((item, i) => (
											<div key={i} className="flex flex-col border-b border-slate-800 pb-4 last:border-0">
												<div className="flex justify-between items-center mb-1">
													<span className="text-slate-400 text-sm">{item.label}</span>
													<span className="font-bold text-purple-400 font-mono">{item.val}</span>
												</div>
												<p className="text-xs text-slate-500 italic">{item.note}</p>
											</div>
										))}
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Pro Tip */}
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					className="p-6 rounded-3xl bg-teal-50 border border-teal-100 flex gap-4 items-center"
				>
					<HelpCircle className="w-8 h-8 text-teal-600 shrink-0" />
					<p className="text-sm text-teal-900 leading-relaxed">
						<span className="font-bold uppercase">Tips Akurasi:</span> Pastikan angka Rupiah yang diinput adalah angka bersih tanpa titik atau koma (Misal: 15000000). AI akan menghitung secara otomatis rasio kesehatan bisnis Anda.
					</p>
				</motion.div>
			</div>
		</DashboardLayout>
	);
}
