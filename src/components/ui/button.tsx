import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: "primary" | "secondary" | "ghost" | "danger";
	size?: "sm" | "md" | "lg";
	isLoading?: boolean;
	leftIcon?: React.ReactNode;
	rightIcon?: React.ReactNode;
}

export function Button({
	className,
	variant = "primary",
	size = "md",
	isLoading = false,
	leftIcon,
	rightIcon,
	children,
	disabled,
	...props
}: ButtonProps) {
	const baseStyles =
		"inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

	const variants = {
		primary:
			"bg-gradient-to-r from-teal-600 to-teal-500 text-white hover:from-teal-700 hover:to-teal-600 focus:ring-teal-500 shadow-lg shadow-teal-500/25",
		secondary:
			"bg-white text-teal-600 border-2 border-teal-600 hover:bg-teal-50 focus:ring-teal-500",
		ghost:
			"bg-transparent text-teal-600 hover:bg-teal-50 focus:ring-teal-500",
		danger:
			"bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 focus:ring-red-500 shadow-lg shadow-red-500/25",
	};

	const sizes = {
		sm: "px-3 py-1.5 text-sm gap-1.5",
		md: "px-5 py-2.5 text-base gap-2",
		lg: "px-7 py-3.5 text-lg gap-2.5",
	};

	return (
		<button
			className={cn(baseStyles, variants[variant], sizes[size], className)}
			disabled={disabled || isLoading}
			{...props}
		>
			{isLoading ? (
				<svg
					className="animate-spin h-5 w-5"
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
				>
					<circle
						className="opacity-25"
						cx="12"
						cy="12"
						r="10"
						stroke="currentColor"
						strokeWidth="4"
					/>
					<path
						className="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
					/>
				</svg>
			) : (
				leftIcon
			)}
			{children}
			{!isLoading && rightIcon}
		</button>
	);
}
