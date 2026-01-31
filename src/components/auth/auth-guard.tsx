"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Spinner } from "@/components/ui/common";

// Public routes that don't require authentication
const publicRoutes = [
	"/",
	"/login",
	"/register",
	"/forgot-password",
	"/reset-password",
	"/verify-email",
];

interface AuthGuardProps {
	children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
	const router = useRouter();
	const pathname = usePathname();
	const { isAuthenticated, isLoading: authLoading } = useAuthStore();
	const [isChecking, setIsChecking] = useState(true);

	useEffect(() => {
		const checkAuth = async () => {
			// Wait for auth store to hydrate
			if (authLoading) return;

			const isPublicRoute = publicRoutes.some(
				(route) => pathname === route || pathname.startsWith(route + "/")
			);

			if (!isPublicRoute && !isAuthenticated) {
				router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
			} else if (isAuthenticated && (pathname === "/login" || pathname === "/register")) {
				router.replace("/dashboard");
			}

			setIsChecking(false);
		};

		checkAuth();
	}, [pathname, isAuthenticated, authLoading, router]);

	// Show content immediately for public routes
	const isPublicRoute = publicRoutes.some(
		(route) => pathname === route || pathname.startsWith(route + "/")
	);

	if (isPublicRoute) {
		return <>{children}</>;
	}

	// Show loading while checking auth
	if (isChecking || authLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gray-50">
				<div className="text-center">
					<Spinner size="lg" />
					<p className="mt-4 text-gray-600">Memuat...</p>
				</div>
			</div>
		);
	}

	return <>{children}</>;
}
