"use client";

import { AuthGuard } from "@/components/auth/auth-guard";

interface ProvidersProps {
	children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
	return (
		<AuthGuard>
			{children}
		</AuthGuard>
	);
}
