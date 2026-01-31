"use client";

import React from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	BookOpen,
	DollarSign,
	Briefcase,
	ShoppingCart,
	Package,
	Info,
	ArrowRight
} from "lucide-react";

export default function MetricsGuidePage() {
	const sections = [
		{
			title: "Keuangan (Financial)",
			icon: DollarSign,
			color: "text-emerald-600",
			bgColor: "bg-emerald-100",
			indicatorColor: "bg-emerald-500",
			borderColor: "border-emerald-200",
			metrics: [
				{
					name: "Total Pendapatan",
					desc: "Seluruh uang tunai maupun non-tunai yang masuk ke bisnis Anda dari hasil penjualan barang atau jasa.",
					context: "Digunakan untuk menghitung rasio pertumbuhan dan profitabilitas dasar."
				},
				{
					name: "HPP / COGS",
					desc: "Biaya yang dikeluarkan langsung untuk memproduksi barang (bahan baku, kemasan) atau membeli stok dagangan.",
					context: "Penting untuk mengetahui Margin Keuntungan Kotor (Gross Profit Margin)."
				},
				{
					name: "Biaya Operasional",
					desc: "Biaya pendukung bisnis yang tetap harus dibayar meskipun tidak ada penjualan (misal: gaji tetap, listrik, wifi, sewa).",
					context: "Digunakan untuk mengukur efisiensi manajemen biaya tetap."
				},
				{
					name: "Saldo Kas Akhir",
					desc: "Jumlah uang 'fresh money' yang tersedia di tangan atau rekening bank bisnis pada akhir periode.",
					context: "Indikator likuiditas atau kemampuan perusahaan membayar utang jangka pendek."
				}
			]
		},
		{
			title: "Operasional (Operational)",
			icon: Briefcase,
			color: "text-blue-600",
			bgColor: "bg-blue-100",
			indicatorColor: "bg-blue-500",
			borderColor: "border-blue-200",
			metrics: [
				{
					name: "Output Produksi",
					desc: "Total unit barang jadi yang berhasil diselesaikan dalam satu periode laporan.",
					context: "Dibandingkan dengan target untuk melihat efisiensi tenaga kerja/mesin."
				},
				{
					name: "Unit Cacat (Defect)",
					desc: "Produk yang gagal memenuhi standar kualitas dan tidak layak jual.",
					context: "Indikator pemborosan bahan baku dan masalah pada proses produksi."
				},
				{
					name: "Downtime Hours",
					desc: "Total waktu di mana aktivitas produksi terhenti total karena gangguan.",
					context: "Mengukur hilangnya potensi pendapatan akibat kendala teknis."
				}
			]
		},
		{
			title: "Penjualan (Sales)",
			icon: ShoppingCart,
			color: "text-purple-600",
			bgColor: "bg-purple-100",
			indicatorColor: "bg-purple-500",
			borderColor: "border-purple-200",
			metrics: [
				{
					name: "Total Transaksi",
					desc: "Berapa kali terjadi pertukaran barang/jasa dengan uang dalam satu periode.",
					context: "Digunakan untuk menghitung Rata-rata Nilai Pesanan (Average Order Value)."
				},
				{
					name: "Pelanggan Baru",
					desc: "Konsumen yang baru pertama kali terdaftar atau bertransaksi di bisnis Anda.",
					context: "Mengukur keberhasilan promosi dan ekspansi pasar."
				},
				{
					name: "Pelanggan Kembali",
					desc: "Jumlah pelanggan lama yang melakukan pembelian berulang (loyalitas).",
					context: "Kunci dari keberlangsungan bisnis jangka panjang (Customer Retention)."
				}
			]
		},
		{
			title: "Persediaan (Inventory)",
			icon: Package,
			color: "text-amber-600",
			bgColor: "bg-amber-100",
			indicatorColor: "bg-amber-500",
			borderColor: "border-amber-200",
			metrics: [
				{
					name: "Nilai Stok",
					desc: "Total harga beli seluruh barang yang masih tersimpan di gudang/rak.",
					context: "Aset bisnis yang belum cair menjadi uang (modal tertanam)."
				},
				{
					name: "Stockout Count",
					desc: "Frekuensi terjadinya kehabisan stok saat ada permintaan pembeli.",
					context: "Indikator hilangnya peluang penjualan akibat manajemen stok yang buruk."
				}
			]
		}
	];

	return (
		<DashboardLayout>
			<div className="max-w-6xl mx-auto space-y-10 pb-20">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="space-y-4"
				>
					<div className="flex items-center gap-3">
						<div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-600">
							<Info className="w-6 h-6" />
						</div>
						<div>
							<h1 className="text-3xl font-extrabold text-gray-900">Penjelasan Metrik Bisnis</h1>
							<p className="text-gray-600">Pelajari definisi dan kegunaan dari setiap data yang Anda masukkan.</p>
						</div>
					</div>
				</motion.div>

				<div className="grid gap-8">
					{sections.map((section, idx) => (
						<motion.div
							key={section.title}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: idx * 0.1 }}
						>
							<Card className="border-none shadow-md overflow-hidden">
								<CardHeader className={`${section.bgColor} border-b ${section.borderColor}`}>
									<div className="flex items-center gap-3">
										<section.icon className={`w-6 h-6 ${section.color}`} />
										<CardTitle className="text-xl font-bold">{section.title}</CardTitle>
									</div>
								</CardHeader>
								<CardContent className="p-0">
									<div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">
										{section.metrics.map((metric, i) => (
											<div key={i} className="p-6 hover:bg-gray-50 transition-colors space-y-3">
												<div className="flex items-center gap-2">
													<div className={`w-1.5 h-6 rounded-full ${section.indicatorColor}`} />
													<h3 className="font-bold text-gray-900">{metric.name}</h3>
												</div>
												<p className="text-sm text-gray-600 leading-relaxed">
													{metric.desc}
												</p>
												<div className="pt-2 flex items-start gap-2">
													<ArrowRight className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
													<p className="text-xs font-medium text-gray-400">
														<span className="text-gray-600 uppercase">Kegunaan: </span>
														{metric.context}
													</p>
												</div>
											</div>
										))}
									</div>
								</CardContent>
							</Card>
						</motion.div>
					))}
				</div>
			</div>
		</DashboardLayout>
	);
}
