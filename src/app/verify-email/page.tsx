"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/common";
import { apiClient } from "@/services/api";
import {
	BarChart3,
	CheckCircle2,
	AlertCircle,
	Mail,
} from "lucide-react";

function VerifyEmailContent() {
	const searchParams = useSearchParams();
	const token = searchParams.get("token");

	const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
	const [message, setMessage] = useState("");

	useEffect(() => {
		const verifyEmail = async () => {
			if (!token) {
				setStatus("error");
				setMessage("Token verifikasi tidak valid.");
				return;
			}

			try {
				await apiClient.post("/auth/verify-email", { token });
				setStatus("success");
				setMessage("Email Anda berhasil diverifikasi!");
			} catch (err: unknown) {
				setStatus("error");
				const error = err as { response?: { data?: { error?: { message?: string } } } };
				setMessage(
					error.response?.data?.error?.message ||
					"Gagal memverifikasi email. Token mungkin sudah kadaluarsa."
				);
			}
		};

		verifyEmail();
	}, [token]);

	if (status === "loading") {
		return (
			<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
				<CardContent className="py-16 text-center">
					<Spinner size="lg" className="mx-auto mb-4" />
					<p className="text-gray-600">Memverifikasi email Anda...</p>
				</CardContent>
			</Card>
		);
	}

	if (status === "success") {
		return (
			<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
				<CardContent className="py-12 text-center">
					<motion.div
						initial={{ scale: 0 }}
						animate={{ scale: 1 }}
						transition={{ type: "spring", duration: 0.5 }}
						className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-6"
					>
						<CheckCircle2 className="w-10 h-10 text-emerald-600" />
					</motion.div>
					<h2 className="text-2xl font-bold text-gray-900 mb-2">
						Email Terverifikasi!
					</h2>
					<p className="text-gray-600 mb-8">
						{message}
					</p>
					<Link href="/login">
						<Button size="lg">
							Masuk ke Akun
						</Button>
					</Link>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
			<CardContent className="py-12 text-center">
				<motion.div
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					className="w-20 h-20 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-6"
				>
					<AlertCircle className="w-10 h-10 text-red-600" />
				</motion.div>
				<h2 className="text-2xl font-bold text-gray-900 mb-2">
					Verifikasi Gagal
				</h2>
				<p className="text-gray-600 mb-8">
					{message}
				</p>
				<div className="flex flex-col gap-3 items-center">
					<Link href="/login">
						<Button>
							Ke Halaman Login
						</Button>
					</Link>
					<p className="text-sm text-gray-500">
						Perlu bantuan?{" "}
						<Link href="mailto:support@bizflow.ai" className="text-teal-600 hover:text-teal-700">
							Hubungi kami
						</Link>
					</p>
				</div>
			</CardContent>
		</Card>
	);
}

export default function VerifyEmailPage() {
	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 flex items-center justify-center p-4">
			{/* Background decoration */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
				<div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
			</div>

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				className="relative z-10 w-full max-w-md"
			>
				{/* Logo */}
				<div className="text-center mb-8">
					<Link href="/" className="inline-flex items-center gap-3">
						<div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
							<BarChart3 className="w-7 h-7 text-white" />
						</div>
						<span className="text-2xl font-bold text-white">BizFlow AI</span>
					</Link>
				</div>

				<Suspense fallback={
					<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
						<CardContent className="py-16 text-center">
							<Spinner size="lg" className="mx-auto mb-4" />
							<p className="text-gray-600">Memuat...</p>
						</CardContent>
					</Card>
				}>
					<VerifyEmailContent />
				</Suspense>
			</motion.div>
		</div>
	);
}
