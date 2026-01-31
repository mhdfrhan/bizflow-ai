import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
	variant?: "default" | "glass" | "gradient" | "success" | "warning" | "error";
	padding?: "none" | "sm" | "md" | "lg";
	hover?: boolean;
}

export function Card({
	className,
	variant = "default",
	padding = "md",
	hover = false,
	children,
	...props
}: CardProps) {
	const baseStyles = "rounded-2xl transition-all duration-200";

	const variants = {
		default: "bg-white border border-gray-200 shadow-lg",
		glass:
			"bg-white/70 backdrop-blur-xl border border-white/20 shadow-xl",
		gradient:
			"bg-gradient-to-br from-white to-gray-50 border border-gray-100 shadow-lg",
		success: "bg-emerald-50 border border-emerald-200",
		warning: "bg-amber-50 border border-amber-200",
		error: "bg-red-50 border border-red-200",
	};

	const paddings = {
		none: "",
		sm: "p-4",
		md: "p-6",
		lg: "p-8",
	};

	const hoverStyles = hover
		? "hover:shadow-xl hover:-translate-y-1 cursor-pointer"
		: "";

	return (
		<div
			className={cn(
				baseStyles,
				variants[variant],
				paddings[padding],
				hoverStyles,
				className
			)}
			{...props}
		>
			{children}
		</div>
	);
}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> { }

export function CardHeader({ className, ...props }: CardHeaderProps) {
	return (
		<div className={cn("mb-4", className)} {...props} />
	);
}

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> { }

export function CardTitle({ className, ...props }: CardTitleProps) {
	return (
		<h3
			className={cn("text-xl font-semibold text-gray-900", className)}
			{...props}
		/>
	);
}

interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> { }

export function CardDescription({ className, ...props }: CardDescriptionProps) {
	return (
		<p
			className={cn("text-sm text-gray-500 mt-1", className)}
			{...props}
		/>
	);
}

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> { }

export function CardContent({ className, ...props }: CardContentProps) {
	return <div className={cn("", className)} {...props} />;
}

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> { }

export function CardFooter({ className, ...props }: CardFooterProps) {
	return (
		<div
			className={cn("mt-4 pt-4 border-t border-gray-100", className)}
			{...props}
		/>
	);
}
