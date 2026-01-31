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
import { api } from "@/services/api";
import { BarChart3, Mail, Lock, Eye, EyeOff, User } from "lucide-react";

const registerSchema = z
	.object({
		fullName: z
			.string()
			.min(2, "Nama minimal 2 karakter")
			.max(100, "Nama terlalu panjang"),
		email: z.string().email("Email tidak valid"),
		password: z
			.string()
			.min(8, "Password minimal 8 karakter")
			.regex(
				/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
				"Password harus mengandung huruf besar, huruf kecil, dan angka"
			),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Password tidak sama",
		path: ["confirmPassword"],
	});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const router = useRouter();

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<RegisterForm>({
		resolver: zodResolver(registerSchema),
	});

	const onSubmit = async (data: RegisterForm) => {
		setIsLoading(true);
		setError(null);

		try {
			await api.auth.register({
				email: data.email,
				password: data.password,
				fullName: data.fullName,
			});
			router.push("/login?registered=true");
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setError(
				error.response?.data?.error?.message ||
				"Registrasi gagal. Silakan coba lagi."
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
						Mulai Analisis Bisnis Anda
					</h1>
					<p className="text-lg text-gray-300">
						Daftar gratis dan dapatkan insight mendalam tentang proses bisnis
						Anda dengan teknologi AI.
					</p>
				</div>
			</div>

			{/* Right side - Register Form */}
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
						<h2 className="text-2xl font-bold text-gray-900 mb-2">Daftar</h2>
						<p className="text-gray-500 mb-6">
							Buat akun baru untuk memulai
						</p>

						{error && (
							<div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
								{error}
							</div>
						)}

						<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
							<Input
								label="Nama Lengkap"
								type="text"
								placeholder="John Doe"
								leftIcon={<User className="w-5 h-5" />}
								error={errors.fullName?.message}
								{...register("fullName")}
							/>

							<Input
								label="Email"
								type="email"
								placeholder="nama@email.com"
								leftIcon={<Mail className="w-5 h-5" />}
								error={errors.email?.message}
								{...register("email")}
							/>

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
								helperText="Min 8 karakter, huruf besar, huruf kecil, dan angka"
								{...register("password")}
							/>

							<Input
								label="Konfirmasi Password"
								type={showConfirmPassword ? "text" : "password"}
								placeholder="••••••••"
								leftIcon={<Lock className="w-5 h-5" />}
								rightIcon={
									<button
										type="button"
										onClick={() => setShowConfirmPassword(!showConfirmPassword)}
										className="text-gray-400 hover:text-gray-600"
									>
										{showConfirmPassword ? (
											<EyeOff className="w-5 h-5" />
										) : (
											<Eye className="w-5 h-5" />
										)}
									</button>
								}
								error={errors.confirmPassword?.message}
								{...register("confirmPassword")}
							/>

							<Button
								type="submit"
								className="w-full"
								size="lg"
								isLoading={isLoading}
							>
								Daftar
							</Button>
						</form>

						<p className="mt-6 text-center text-sm text-gray-600">
							Sudah punya akun?{" "}
							<Link
								href="/login"
								className="text-teal-600 hover:text-teal-700 font-medium"
							>
								Login di sini
							</Link>
						</p>
					</Card>
				</motion.div>
			</div>
		</div>
	);
}
