"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth-store";
import { api } from "@/services/api";
import { BarChart3, Mail, Lock, Eye, EyeOff } from "lucide-react";

const loginSchema = z.object({
	email: z.string().email("Email tidak valid"),
	password: z.string().min(1, "Password wajib diisi"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const router = useRouter();
	const { login } = useAuthStore();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LoginForm>({
		resolver: zodResolver(loginSchema),
	});

	const onSubmit = async (data: LoginForm) => {
		setIsLoading(true);
		setError(null);

		try {
			const response = await api.auth.login(data);
			const { user, tokens } = response.data.data;
			login(user, tokens);
			router.push("/dashboard");
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setError(
				error.response?.data?.error?.message || "Login gagal. Silakan coba lagi."
			);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex">
			{/* Left side - Branding */}
			<div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 p-12 items-center justify-center">
				<div className="max-w-md">
					<div className="flex items-center gap-3 mb-8">
						<div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
							<BarChart3 className="w-7 h-7 text-white" />
						</div>
						<span className="text-2xl font-bold text-white">BizFlow AI</span>
					</div>
					<h1 className="text-4xl font-bold text-white mb-6">
						Selamat Datang Kembali
					</h1>
					<p className="text-lg text-gray-300">
						Masuk ke akun Anda untuk melanjutkan analisis bisnis dan melihat
						rekomendasi perbaikan terbaru.
					</p>
				</div>
			</div>

			{/* Right side - Login Form */}
			<div className="flex-1 flex items-center justify-center p-8">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					className="w-full max-w-md"
				>
					{/* Mobile logo */}
					<div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
						<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center">
							<BarChart3 className="w-6 h-6 text-white" />
						</div>
						<span className="text-xl font-bold text-gray-900">BizFlow AI</span>
					</div>

					<Card>
						<h2 className="text-2xl font-bold text-gray-900 mb-2">Login</h2>
						<p className="text-gray-500 mb-6">
							Masukkan email dan password Anda
						</p>

						{error && (
							<div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
								{error}
							</div>
						)}

						<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
							<Input
								label="Email"
								type="email"
								placeholder="nama@email.com"
								leftIcon={<Mail className="w-5 h-5" />}
								error={errors.email?.message}
								{...register("email")}
							/>

							<div className="relative">
								<Input
									label="Password"
									type={showPassword ? "text" : "password"}
									placeholder="••••••••"
									leftIcon={<Lock className="w-5 h-5" />}
									rightIcon={
										<button
											type="button"
											onClick={() => setShowPassword(!showPassword)}
											className="text-gray-400 hover:text-gray-600"
										>
											{showPassword ? (
												<EyeOff className="w-5 h-5" />
											) : (
												<Eye className="w-5 h-5" />
											)}
										</button>
									}
									error={errors.password?.message}
									{...register("password")}
								/>
							</div>

							<div className="flex items-center justify-between">
								<label className="flex items-center gap-2">
									<input
										type="checkbox"
										className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
									/>
									<span className="text-sm text-gray-600">Ingat saya</span>
								</label>
								<Link
									href="/forgot-password"
									className="text-sm text-teal-600 hover:text-teal-700"
								>
									Lupa password?
								</Link>
							</div>

							<Button
								type="submit"
								className="w-full"
								size="lg"
								isLoading={isLoading}
							>
								Login
							</Button>
						</form>

						<p className="mt-6 text-center text-sm text-gray-600">
							Belum punya akun?{" "}
							<Link
								href="/register"
								className="text-teal-600 hover:text-teal-700 font-medium"
							>
								Daftar sekarang
							</Link>
						</p>
					</Card>
				</motion.div>
			</div>
		</div>
	);
}
