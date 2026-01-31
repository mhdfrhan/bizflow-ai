"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileSearch, Home, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
	return (
		<div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
			<motion.div
				initial={{ opacity: 0, scale: 0.9 }}
				animate={{ opacity: 1, scale: 1 }}
				className="max-w-md w-full text-center"
			>
				<div className="mb-8 flex justify-center">
					<div className="w-24 h-24 rounded-3xl bg-teal-100 flex items-center justify-center text-teal-600">
						<FileSearch className="w-12 h-12" />
					</div>
				</div>

				<h1 className="text-6xl font-extrabold text-teal-600 mb-4">404</h1>
				<h2 className="text-2xl font-bold text-gray-900 mb-2">Halaman Tidak Ditemukan</h2>
				<p className="text-gray-600 mb-8">
					Maaf, halaman yang Anda cari tidak dapat ditemukan atau telah dipindahkan.
				</p>

				<div className="flex flex-col sm:flex-row gap-3 justify-center">
					<Button
						variant="secondary"
						onClick={() => window.history.back()}
						leftIcon={<ChevronLeft className="w-4 h-4" />}
					>
						Kembali
					</Button>
					<Link href="/dashboard" className="block">
						<Button leftIcon={<Home className="w-4 h-4" />}>
							Dashboard
						</Button>
					</Link>
				</div>

				<div className="mt-12">
					<p className="text-sm text-gray-400">
						© 2026 BizFlow AI. Semua Hak Dilindungi.
					</p>
				</div>
			</motion.div>
		</div>
	);
}
