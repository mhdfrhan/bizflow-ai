"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import {
	DollarSign,
	ShoppingCart,
	ArrowRight
} from "lucide-react";

export default function GuideRedirectPage() {
	const hubs = [
		{
			title: "Penjelasan Metrik Bisnis",
			desc: "Pahami definisi mendalam dari setiap indikator keuangan, operasional, dan stok agar data Anda konsisten.",
			icon: DollarSign,
			href: "/guide/metrics",
			color: "emerald"
		},
		{
			title: "Contoh & Langkah Pengisian",
			desc: "Lihat studi kasus nyata dan panduan visual langkah demi langkah untuk pengisian data yang akurat.",
			icon: ShoppingCart,
			href: "/guide/examples",
			color: "purple"
		}
	];

	return (
		<DashboardLayout>
			<div className="max-w-4xl mx-auto space-y-12 py-12">
				<div className="text-center space-y-4">
					<h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
						Pilih Jenis Panduan
					</h1>
					<p className="text-lg text-gray-600">
						Klik salah satu kategori di bawah untuk mulai memahami sistem BizFlow AI.
					</p>
				</div>
				<div className="grid sm:grid-cols-2 gap-8">
					{hubs.map((hub) => {
						const colorStyles = hub.color === "emerald"
							? "bg-emerald-100 text-emerald-600 border-emerald-500"
							: "bg-purple-100 text-purple-600 border-purple-500";
						const textHover = hub.color === "emerald" ? "text-emerald-600" : "text-purple-600";

						return (
							<Link key={hub.href} href={hub.href}>
								<Card className="h-full border-2 border-transparent hover:border-teal-500 transition-all group cursor-pointer overflow-hidden">
									<CardContent className="p-10 text-center space-y-6">
										<div className={`w-20 h-20 rounded-3xl ${colorStyles.split(' ').slice(0, 2).join(' ')} mx-auto flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
											<hub.icon className="w-10 h-10" />
										</div>
										<div className="space-y-2">
											<h3 className="text-2xl font-bold text-gray-900">{hub.title}</h3>
											<p className="text-gray-500 leading-relaxed">{hub.desc}</p>
										</div>
										<div className={cn("inline-flex items-center gap-2 font-bold group-hover:translate-x-2 transition-transform", textHover)}>
											Mulai Belajar <ArrowRight className="w-4 h-4" />
										</div>
									</CardContent>
								</Card>
							</Link>
						);
					})}
				</div>

				{/* Quick CTA */}
				<div className="bg-slate-50 rounded-3xl p-8 border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
					<div className="space-y-1">
						<h4 className="text-lg font-bold text-gray-900">Sudah Paham Semuanya?</h4>
						<p className="text-sm text-gray-500">Anda bisa langsung memulai pengisian data bisnis pertama Anda.</p>
					</div>
					<Link
						href="/process-input/new"
						className="px-8 py-3 bg-teal-500 text-white font-bold rounded-2xl hover:bg-teal-600 transition-colors shadow-lg shadow-teal-100"
					>
						Input Data Sekarang
					</Link>
				</div>
			</div>
		</DashboardLayout>
	);
}
