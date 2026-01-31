"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, Skeleton, Alert } from "@/components/ui/common";
import { useAuthStore } from "@/stores/auth-store";
import { api } from "@/services/api";
import {
	User,
	Mail,
	Calendar,
	Building2,
	Edit3,
	Save,
	X,
	CheckCircle2,
} from "lucide-react";
import Link from "next/link";

const profileSchema = z.object({
	fullName: z.string().min(2, "Nama minimal 2 karakter"),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function AccountPage() {
	const { user, login, tokens } = useAuthStore();

	const [isEditing, setIsEditing] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isFetching, setIsFetching] = useState(true);
	const [success, setSuccess] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<ProfileForm>({
		resolver: zodResolver(profileSchema),
		defaultValues: {
			fullName: user?.fullName || "",
		},
	});

	useEffect(() => {
		fetchUserData();
	}, []);

	const fetchUserData = async () => {
		try {
			const response = await api.user.getMe();
			const userData = response.data?.data;
			if (userData && tokens) {
				login(userData, tokens);
				reset({ fullName: userData.fullName });
			}
		} catch (err) {
			console.error("Error fetching user:", err);
		} finally {
			setIsFetching(false);
		}
	};

	const onSubmit = async (data: ProfileForm) => {
		setIsLoading(true);
		setError(null);
		setSuccess(false);

		try {
			const response = await api.user.updateMe(data);
			const updatedUser = response.data?.data;

			if (updatedUser && tokens) {
				login(updatedUser, tokens);
			}

			setSuccess(true);
			setIsEditing(false);
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setError(
				error.response?.data?.error?.message ||
				"Gagal memperbarui profil."
			);
		} finally {
			setIsLoading(false);
		}
	};

	const handleCancel = () => {
		setIsEditing(false);
		reset({ fullName: user?.fullName || "" });
		setError(null);
	};

	const formatDate = (date: string | undefined) => {
		if (!date) return "-";
		return new Date(date).toLocaleDateString("id-ID", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	if (isFetching) {
		return (
			<DashboardLayout>
				<div className="max-w-2xl mx-auto space-y-6">
					<Skeleton className="h-8 w-48" />
					<Card>
						<CardContent className="p-6">
							<Skeleton className="h-48" />
						</CardContent>
					</Card>
				</div>
			</DashboardLayout>
		);
	}

	return (
		<DashboardLayout>
			<div className="max-w-2xl mx-auto space-y-6">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
				>
					<h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
						<User className="w-7 h-7 text-teal-600" />
						Akun Saya
					</h1>
					<p className="text-gray-600 mt-1">
						Lihat dan kelola informasi akun Anda
					</p>
				</motion.div>

				{/* Success Message */}
				{success && (
					<Alert variant="success">
						<CheckCircle2 className="w-5 h-5" />
						Profil berhasil diperbarui!
					</Alert>
				)}

				{/* Profile Card */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.1 }}
				>
					<Card>
						<CardHeader className="flex flex-row items-center justify-between">
							<CardTitle>Informasi Profil</CardTitle>
							{!isEditing && (
								<Button
									variant="ghost"
									size="sm"
									onClick={() => setIsEditing(true)}
									leftIcon={<Edit3 className="w-4 h-4" />}
								>
									Edit
								</Button>
							)}
						</CardHeader>
						<CardContent>
							<div className="flex items-start gap-6">
								{/* Avatar */}
								<Avatar
									size="xl"
									fallback={user?.fullName || "User"}
								/>

								{/* Info */}
								<div className="flex-1">
									{isEditing ? (
										<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
											{error && (
												<Alert variant="error" className="mb-4">
													{error}
												</Alert>
											)}

											<Input
												label="Nama Lengkap"
												{...register("fullName")}
												error={errors.fullName?.message}
											/>

											<div className="flex gap-3">
												<Button
													type="submit"
													isLoading={isLoading}
													leftIcon={<Save className="w-4 h-4" />}
												>
													Simpan
												</Button>
												<Button
													type="button"
													variant="secondary"
													onClick={handleCancel}
													leftIcon={<X className="w-4 h-4" />}
												>
													Batal
												</Button>
											</div>
										</form>
									) : (
										<div className="space-y-4">
											<div>
												<label className="text-sm text-gray-500">Nama Lengkap</label>
												<p className="font-medium text-gray-900 text-lg">
													{user?.fullName || "-"}
												</p>
											</div>

											<div className="flex items-center gap-2 text-gray-600">
												<Mail className="w-4 h-4" />
												<span>{user?.email || "-"}</span>
											</div>

											<div className="flex items-center gap-2 text-gray-600">
												<Calendar className="w-4 h-4" />
												<span>Bergabung: {formatDate(user?.createdAt)}</span>
											</div>
										</div>
									)}
								</div>
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Business Profile Link */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
				>
					<Card>
						<CardContent className="p-6">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-4">
									<div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center">
										<Building2 className="w-6 h-6 text-teal-600" />
									</div>
									<div>
										<h3 className="font-semibold text-gray-900">Profil Bisnis</h3>
										<p className="text-sm text-gray-500">
											Kelola informasi bisnis Anda
										</p>
									</div>
								</div>
								<Link href="/profile/business">
									<Button variant="secondary">
										Lihat Profil Bisnis
									</Button>
								</Link>
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Quick Links */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.3 }}
				>
					<Card>
						<CardHeader>
							<CardTitle>Pengaturan Lainnya</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<Link href="/settings" className="block">
								<div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
									<span className="text-gray-700">Ubah Password</span>
									<span className="text-gray-400">→</span>
								</div>
							</Link>
							<Link href="/settings" className="block">
								<div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
									<span className="text-gray-700">Notifikasi</span>
									<span className="text-gray-400">→</span>
								</div>
							</Link>
						</CardContent>
					</Card>
				</motion.div>
			</div>
		</DashboardLayout>
	);
}
