"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select } from "@/components/ui/input";
import { useBusinessStore } from "@/stores/business-store";
import { api } from "@/services/api";
import { Building2, Save, MapPin } from "lucide-react";

const businessProfileSchema = z.object({
	businessName: z.string().min(2, "Nama bisnis minimal 2 karakter"),
	businessType: z.string().min(1, "Pilih tipe bisnis"),
	industrySector: z.string().min(1, "Pilih sektor industri"),
	businessScale: z.string().min(1, "Pilih skala bisnis"),
	employeeCount: z.preprocess(
		(val) => (val === "" || val === undefined ? 0 : Number(val)),
		z.number().min(0, "Jumlah karyawan tidak valid")
	),
	monthlyRevenueRange: z.string().min(1, "Pilih range pendapatan"),
	locationCity: z.string().min(1, "Masukkan kota"),
	locationProvince: z.string().min(1, "Masukkan provinsi"),
	establishedYear: z.preprocess(
		(val) => (val === "" || val === undefined ? new Date().getFullYear() : Number(val)),
		z.number().min(1900, "Tahun tidak valid").max(new Date().getFullYear(), "Tahun tidak valid")
	),
	businessDescription: z.string().optional(),
	mainProducts: z.string().optional(),
	targetMarket: z.string().optional(),
	hasOnlinePresence: z.boolean().default(false),
});

type BusinessProfileForm = z.infer<typeof businessProfileSchema>;

const businessTypeOptions = [
	{ value: "individual", label: "Perorangan" },
	{ value: "cv", label: "CV" },
	{ value: "pt", label: "PT" },
	{ value: "ud", label: "UD" },
	{ value: "cooperative", label: "Koperasi" },
	{ value: "other", label: "Lainnya" },
];

const industryOptions = [
	{ value: "food_beverage", label: "Makanan & Minuman" },
	{ value: "retail", label: "Retail & Perdagangan" },
	{ value: "services", label: "Jasa" },
	{ value: "manufacturing", label: "Manufaktur" },
	{ value: "agriculture", label: "Pertanian" },
	{ value: "creative", label: "Industri Kreatif" },
	{ value: "other", label: "Lainnya" },
];

const scaleOptions = [
	{ value: "micro", label: "Mikro (< 10 karyawan)" },
	{ value: "small", label: "Kecil (10-49 karyawan)" },
	{ value: "medium", label: "Menengah (50-99 karyawan)" },
];

const revenueOptions = [
	{ value: "below_10m", label: "< Rp 10 juta/bulan" },
	{ value: "10m_50m", label: "Rp 10-50 juta/bulan" },
	{ value: "50m_100m", label: "Rp 50-100 juta/bulan" },
	{ value: "100m_300m", label: "Rp 100-300 juta/bulan" },
	{ value: "300m_500m", label: "Rp 300-500 juta/bulan" },
	{ value: "above_500m", label: "> Rp 500 juta/bulan" },
];

export default function BusinessProfilePage() {
	const [isLoading, setIsLoading] = useState(false);
	const [isFetching, setIsFetching] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);
	const router = useRouter();
	const { businessProfile, setBusinessProfile } = useBusinessStore();

	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
	} = useForm<BusinessProfileForm>({
		resolver: zodResolver(businessProfileSchema),
	});

	// Fetch existing profile on mount
	useEffect(() => {
		const fetchProfile = async () => {
			try {
				const response = await api.business.get();
				const profile = response.data?.data;
				if (profile) {
					setBusinessProfile(profile);
					// Reset form with fetched data
					reset({
						businessName: profile.businessName,
						businessType: profile.businessType,
						industrySector: profile.industrySector,
						businessScale: profile.businessScale,
						employeeCount: profile.employeeCount,
						monthlyRevenueRange: profile.monthlyRevenueRange,
						locationCity: profile.locationCity,
						locationProvince: profile.locationProvince,
						establishedYear: profile.establishedYear,
						businessDescription: profile.businessDescription || "",
						mainProducts: profile.mainProducts || "",
						targetMarket: profile.targetMarket || "",
						hasOnlinePresence: profile.hasOnlinePresence,
					});
				}
			} catch (err) {
				// Profile doesn't exist yet, that's OK
				console.log("No existing profile found");
			} finally {
				setIsFetching(false);
			}
		};

		fetchProfile();
	}, [reset, setBusinessProfile]);

	const onSubmit = async (data: BusinessProfileForm) => {
		setIsLoading(true);
		setError(null);
		setSuccess(false);

		try {
			const response = businessProfile
				? await api.business.update(data)
				: await api.business.create(data);

			setBusinessProfile(response.data.data);
			setSuccess(true);

			if (!businessProfile) {
				router.push("/dashboard");
			}
		} catch (err: unknown) {
			const error = err as { response?: { data?: { error?: { message?: string } } } };
			setError(
				error.response?.data?.error?.message ||
				"Gagal menyimpan profil. Silakan coba lagi."
			);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<DashboardLayout>
			<div className="max-w-4xl mx-auto">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
				>
					<div className="flex items-center gap-4 mb-8">
						<div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center">
							<Building2 className="w-6 h-6 text-teal-600" />
						</div>
						<div>
							<h1 className="text-2xl font-bold text-gray-900">Profil Bisnis</h1>
							<p className="text-gray-600">
								{businessProfile
									? "Edit informasi bisnis Anda"
									: "Lengkapi profil bisnis untuk memulai analisis"}
							</p>
						</div>
					</div>

					{error && (
						<div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
							{error}
						</div>
					)}

					{success && (
						<div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600">
							Profil bisnis berhasil disimpan!
						</div>
					)}

					<form onSubmit={handleSubmit(onSubmit)}>
						<Card className="mb-6">
							<CardHeader>
								<CardTitle>Informasi Dasar</CardTitle>
							</CardHeader>
							<CardContent className="grid md:grid-cols-2 gap-6">
								<Input
									label="Nama Bisnis"
									placeholder="Contoh: Warung Makan Barokah"
									error={errors.businessName?.message}
									{...register("businessName")}
								/>

								<Select
									label="Tipe Bisnis"
									options={businessTypeOptions}
									placeholder="Pilih tipe bisnis"
									error={errors.businessType?.message}
									{...register("businessType")}
								/>

								<Select
									label="Sektor Industri"
									options={industryOptions}
									placeholder="Pilih sektor"
									error={errors.industrySector?.message}
									{...register("industrySector")}
								/>

								<Select
									label="Skala Bisnis"
									options={scaleOptions}
									placeholder="Pilih skala"
									error={errors.businessScale?.message}
									{...register("businessScale")}
								/>

								<Input
									label="Jumlah Karyawan"
									type="number"
									placeholder="0"
									error={errors.employeeCount?.message}
									{...register("employeeCount")}
								/>

								<Select
									label="Range Pendapatan Bulanan"
									options={revenueOptions}
									placeholder="Pilih range"
									error={errors.monthlyRevenueRange?.message}
									{...register("monthlyRevenueRange")}
								/>

								<Input
									label="Tahun Berdiri"
									type="number"
									placeholder="2020"
									error={errors.establishedYear?.message}
									{...register("establishedYear")}
								/>

								<div className="flex items-center gap-3 self-end pb-3">
									<input
										type="checkbox"
										id="hasOnlinePresence"
										className="w-5 h-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
										{...register("hasOnlinePresence")}
									/>
									<label htmlFor="hasOnlinePresence" className="text-gray-700">
										Memiliki kehadiran online (website/marketplace)
									</label>
								</div>
							</CardContent>
						</Card>

						<Card className="mb-6">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<MapPin className="w-5 h-5" />
									Lokasi
								</CardTitle>
							</CardHeader>
							<CardContent className="grid md:grid-cols-2 gap-6">
								<Input
									label="Kota/Kabupaten"
									placeholder="Contoh: Bandung"
									error={errors.locationCity?.message}
									{...register("locationCity")}
								/>

								<Input
									label="Provinsi"
									placeholder="Contoh: Jawa Barat"
									error={errors.locationProvince?.message}
									{...register("locationProvince")}
								/>
							</CardContent>
						</Card>

						<Card className="mb-6">
							<CardHeader>
								<CardTitle>Informasi Tambahan (Opsional)</CardTitle>
							</CardHeader>
							<CardContent className="space-y-6">
								<Textarea
									label="Deskripsi Bisnis"
									placeholder="Jelaskan bisnis Anda secara singkat..."
									{...register("businessDescription")}
								/>

								<Input
									label="Produk/Layanan Utama"
									placeholder="Contoh: Nasi Goreng, Mie Ayam, Minuman"
									{...register("mainProducts")}
								/>

								<Input
									label="Target Pasar"
									placeholder="Contoh: Karyawan kantor, Mahasiswa"
									{...register("targetMarket")}
								/>
							</CardContent>
						</Card>

						<div className="flex justify-end gap-4">
							<Button
								type="button"
								variant="secondary"
								onClick={() => router.back()}
							>
								Batal
							</Button>
							<Button
								type="submit"
								isLoading={isLoading}
								leftIcon={<Save className="w-5 h-5" />}
							>
								Simpan Profil
							</Button>
						</div>
					</form>
				</motion.div>
			</div>
		</DashboardLayout>
	);
}
