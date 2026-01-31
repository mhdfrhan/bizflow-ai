"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch, Alert } from "@/components/ui/common";
import { useAuthStore } from "@/stores/auth-store";
import { api } from "@/services/api";
import {
	Settings,
	Lock,
	Bell,
	Trash2,
	CheckCircle2,
	AlertTriangle,
} from "lucide-react";

// Password change schema
const passwordSchema = z.object({
	currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
	newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
	confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
}).refine((data) => data.newPassword === data.confirmPassword, {
	message: "Password tidak cocok",
	path: ["confirmPassword"],
});

type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
	const { user, logout } = useAuthStore();

	// Password change states
	const [isChangingPassword, setIsChangingPassword] = useState(false);
	const [passwordSuccess, setPasswordSuccess] = useState(false);
	const [passwordError, setPasswordError] = useState<string | null>(null);

	// Notification preferences
	const [emailNotifications, setEmailNotifications] = useState(true);
	const [analysisReminder, setAnalysisReminder] = useState(true);
	const [weeklyReport, setWeeklyReport] = useState(false);

	// Delete account
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<PasswordForm>({
		resolver: zodResolver(passwordSchema),
	});

	const onPasswordSubmit = async (data: PasswordForm) => {
		setIsChangingPassword(true);
		setPasswordError(null);
		setPasswordSuccess(false);

		try {
			await api.user.changePassword({
				currentPassword: data.currentPassword,
				newPassword: data.newPassword,
			});

			setPasswordSuccess(true);
			reset();
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setPasswordError(
				error.response?.data?.error?.message ||
				"Gagal mengubah password. Pastikan password saat ini benar."
			);
		} finally {
			setIsChangingPassword(false);
		}
	};

	const handleDeleteAccount = async () => {
		setIsDeleting(true);

		try {
			// TODO: Implement delete account API
			// await api.user.deleteAccount();
			logout();
			window.location.href = "/";
		} catch (err) {
			console.error("Error deleting account:", err);
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<DashboardLayout>
			<div className="max-w-3xl mx-auto space-y-8">
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
				>
					<h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
						<Settings className="w-7 h-7 text-teal-600" />
						Pengaturan
					</h1>
					<p className="text-gray-600 mt-1">
						Kelola akun dan preferensi Anda
					</p>
				</motion.div>

				{/* Change Password */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.1 }}
				>
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Lock className="w-5 h-5" />
								Ubah Password
							</CardTitle>
						</CardHeader>
						<CardContent>
							{passwordSuccess && (
								<Alert variant="success" className="mb-4">
									<CheckCircle2 className="w-5 h-5" />
									Password berhasil diubah!
								</Alert>
							)}

							{passwordError && (
								<Alert variant="error" className="mb-4">
									<AlertTriangle className="w-5 h-5" />
									{passwordError}
								</Alert>
							)}

							<form onSubmit={handleSubmit(onPasswordSubmit)} className="space-y-4">
								<Input
									type="password"
									label="Password Saat Ini"
									{...register("currentPassword")}
									error={errors.currentPassword?.message}
								/>
								<Input
									type="password"
									label="Password Baru"
									{...register("newPassword")}
									error={errors.newPassword?.message}
									helperText="Minimal 8 karakter"
								/>
								<Input
									type="password"
									label="Konfirmasi Password Baru"
									{...register("confirmPassword")}
									error={errors.confirmPassword?.message}
								/>
								<Button
									type="submit"
									isLoading={isChangingPassword}
								>
									Ubah Password
								</Button>
							</form>
						</CardContent>
					</Card>
				</motion.div>

				{/* Notification Preferences */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
				>
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Bell className="w-5 h-5" />
								Notifikasi
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="flex items-center justify-between">
								<div>
									<p className="font-medium text-gray-900">Notifikasi Email</p>
									<p className="text-sm text-gray-500">
										Terima notifikasi penting via email
									</p>
								</div>
								<Switch
									checked={emailNotifications}
									onChange={setEmailNotifications}
								/>
							</div>

							<div className="flex items-center justify-between">
								<div>
									<p className="font-medium text-gray-900">Pengingat Analisis</p>
									<p className="text-sm text-gray-500">
										Ingatkan untuk input data secara berkala
									</p>
								</div>
								<Switch
									checked={analysisReminder}
									onChange={setAnalysisReminder}
								/>
							</div>

							<div className="flex items-center justify-between">
								<div>
									<p className="font-medium text-gray-900">Laporan Mingguan</p>
									<p className="text-sm text-gray-500">
										Terima ringkasan analisis setiap minggu
									</p>
								</div>
								<Switch
									checked={weeklyReport}
									onChange={setWeeklyReport}
								/>
							</div>

							<div className="pt-4 border-t border-gray-100">
								<Button variant="secondary">
									Simpan Preferensi
								</Button>
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Danger Zone */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.3 }}
				>
					<Card className="border-red-200">
						<CardHeader>
							<CardTitle className="flex items-center gap-2 text-red-600">
								<Trash2 className="w-5 h-5" />
								Zona Berbahaya
							</CardTitle>
						</CardHeader>
						<CardContent>
							{!showDeleteConfirm ? (
								<div className="flex items-center justify-between">
									<div>
										<p className="font-medium text-gray-900">Hapus Akun</p>
										<p className="text-sm text-gray-500">
											Hapus akun dan semua data Anda secara permanen
										</p>
									</div>
									<Button
										variant="danger"
										onClick={() => setShowDeleteConfirm(true)}
									>
										Hapus Akun
									</Button>
								</div>
							) : (
								<div className="p-4 bg-red-50 rounded-xl">
									<p className="font-medium text-red-800 mb-2">
										Apakah Anda yakin?
									</p>
									<p className="text-sm text-red-600 mb-4">
										Tindakan ini tidak dapat dibatalkan. Semua data bisnis dan analisis Anda akan dihapus secara permanen.
									</p>
									<div className="flex gap-3">
										<Button
											variant="secondary"
											onClick={() => setShowDeleteConfirm(false)}
										>
											Batal
										</Button>
										<Button
											variant="danger"
											onClick={handleDeleteAccount}
											isLoading={isDeleting}
										>
											Ya, Hapus Akun Saya
										</Button>
									</div>
								</div>
							)}
						</CardContent>
					</Card>
				</motion.div>
			</div>
		</DashboardLayout>
	);
}
