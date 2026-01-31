"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/common";
import { api } from "@/services/api";
import {
	BarChart3,
	Mail,
	ArrowLeft,
	CheckCircle2,
} from "lucide-react";

const forgotPasswordSchema = z.object({
	email: z.string().email("Email tidak valid"),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
	const [isLoading, setIsLoading] = useState(false);
	const [isSuccess, setIsSuccess] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ForgotPasswordForm>({
		resolver: zodResolver(forgotPasswordSchema),
	});

	const onSubmit = async (data: ForgotPasswordForm) => {
		setIsLoading(true);
		setError(null);

		try {
			await api.auth.forgotPassword(data.email);
			setIsSuccess(true);
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			// Always show success to prevent email enumeration
			setIsSuccess(true);
		} finally {
			setIsLoading(false);
		}
	};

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

				<Card className="bg-white/95 backdrop-blur-xl shadow-2xl">
					<CardHeader className="text-center">
						<CardTitle className="text-2xl">Lupa Password?</CardTitle>
						<p className="text-gray-600 mt-2">
							Masukkan email Anda dan kami akan mengirimkan link reset password.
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
									Email Terkirim!
								</h3>
								<p className="text-gray-600 mb-6">
									Jika email terdaftar, Anda akan menerima link untuk reset password.
									Silakan cek inbox dan folder spam Anda.
								</p>
								<Link href="/login">
									<Button variant="secondary" leftIcon={<ArrowLeft className="w-4 h-4" />}>
										Kembali ke Login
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
									label="Email"
									type="email"
									placeholder="email@example.com"
									leftIcon={<Mail className="w-5 h-5 text-gray-400" />}
									{...register("email")}
									error={errors.email?.message}
								/>

								<Button
									type="submit"
									className="w-full"
									isLoading={isLoading}
								>
									Kirim Link Reset
								</Button>

								<div className="text-center">
									<Link
										href="/login"
										className="text-sm text-teal-600 hover:text-teal-700 font-medium inline-flex items-center gap-1"
									>
										<ArrowLeft className="w-4 h-4" />
										Kembali ke Login
									</Link>
								</div>
							</form>
						)}
					</CardContent>
				</Card>
			</motion.div>
		</div>
	);
}
