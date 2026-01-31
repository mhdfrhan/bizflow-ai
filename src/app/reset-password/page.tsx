"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, Spinner } from "@/components/ui/common";
import { api } from "@/services/api";
import {
	BarChart3,
	Lock,
	CheckCircle2,
	AlertCircle,
} from "lucide-react";

const resetPasswordSchema = z.object({
	password: z.string().min(8, "Password minimal 8 karakter"),
	confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
}).refine((data) => data.password === data.confirmPassword, {
	message: "Password tidak cocok",
	path: ["confirmPassword"],
});

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get("token");

	const [isLoading, setIsLoading] = useState(false);
	const [isSuccess, setIsSuccess] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ResetPasswordForm>({
		resolver: zodResolver(resetPasswordSchema),
	});

	const onSubmit = async (data: ResetPasswordForm) => {
		if (!token) {
			setError("Token tidak valid. Silakan minta link reset password baru.");
			return;
		}

		setIsLoading(true);
		setError(null);

		try {
			await api.auth.resetPassword(token, data.password);
			setIsSuccess(true);
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setError(
				error.response?.data?.error?.message ||
				"Gagal mereset password. Token mungkin sudah kadaluarsa."
			);
		} finally {
			setIsLoading(false);
		}
	};

	if (!token) {
		return (
			<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
				<CardContent className="py-12 text-center">
					<div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
						<AlertCircle className="w-8 h-8 text-red-600" />
					</div>
					<h3 className="text-lg font-semibold text-gray-900 mb-2">
						Token Tidak Valid
					</h3>
					<p className="text-gray-600 mb-6">
						Link reset password tidak valid atau sudah kadaluarsa.
					</p>
					<Link href="/forgot-password">
						<Button variant="secondary">
							Minta Link Baru
						</Button>
					</Link>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
			<CardHeader className="text-center">
				<CardTitle className="text-2xl">Reset Password</CardTitle>
				<p className="text-gray-600 mt-2">
					Buat password baru untuk akun Anda.
				</p>
			</CardHeader>
			<CardContent>
				{isSuccess ? (
					<motion.div
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						className="text-center py-6"
					>
						<div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-4">
							<CheckCircle2 className="w-8 h-8 text-emerald-600" />
						</div>
						<h3 className="text-lg font-semibold text-gray-900 mb-2">
							Password Berhasil Direset!
						</h3>
						<p className="text-gray-600 mb-6">
							Silakan login dengan password baru Anda.
						</p>
						<Link href="/login">
							<Button>
								Login Sekarang
							</Button>
						</Link>
					</motion.div>
				) : (
					<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
						{error && (
							<Alert variant="error">
								{error}
							</Alert>
						)}

						<Input
							label="Password Baru"
							type="password"
							placeholder="••••••••"
							leftIcon={<Lock className="w-5 h-5 text-gray-400" />}
							{...register("password")}
							error={errors.password?.message}
							helperText="Minimal 8 karakter"
						/>

						<Input
							label="Konfirmasi Password"
							type="password"
							placeholder="••••••••"
							leftIcon={<Lock className="w-5 h-5 text-gray-400" />}
							{...register("confirmPassword")}
							error={errors.confirmPassword?.message}
						/>

						<Button
							type="submit"
							className="w-full"
							isLoading={isLoading}
						>
							Reset Password
						</Button>
					</form>
				)}
			</CardContent>
		</Card>
	);
}

export default function ResetPasswordPage() {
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
						<CardContent className="py-12 flex items-center justify-center">
							<Spinner size="lg" />
						</CardContent>
					</Card>
				}>
					<ResetPasswordContent />
				</Suspense>
			</motion.div>
		</div>
	);
}
