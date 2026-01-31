"use client";

import React from "react";
import { cn } from "@/lib/utils";

// ============ Badge Component ============
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	variant?: "default" | "success" | "warning" | "error" | "info";
	size?: "sm" | "md" | "lg";
}

const badgeVariants = {
	default: "bg-gray-100 text-gray-700",
	success: "bg-emerald-100 text-emerald-700",
	warning: "bg-amber-100 text-amber-700",
	error: "bg-red-100 text-red-700",
	info: "bg-teal-100 text-teal-700",
};

const badgeSizes = {
	sm: "px-2 py-0.5 text-xs",
	md: "px-2.5 py-1 text-sm",
	lg: "px-3 py-1.5 text-sm",
};

export function Badge({
	className,
	variant = "default",
	size = "md",
	children,
	...props
}: BadgeProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center font-medium rounded-full",
				badgeVariants[variant],
				badgeSizes[size],
				className
			)}
			{...props}
		>
			{children}
		</span>
	);
}

// ============ Avatar Component ============
export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
	src?: string;
	alt?: string;
	fallback?: string;
	size?: "sm" | "md" | "lg" | "xl";
}

const avatarSizes = {
	sm: "w-8 h-8 text-xs",
	md: "w-10 h-10 text-sm",
	lg: "w-12 h-12 text-base",
	xl: "w-16 h-16 text-lg",
};

export function Avatar({
	className,
	src,
	alt = "",
	fallback,
	size = "md",
	...props
}: AvatarProps) {
	const [hasError, setHasError] = React.useState(false);

	const initials = fallback
		? fallback
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
			.slice(0, 2)
		: "?";

	return (
		<div
			className={cn(
				"relative rounded-full overflow-hidden bg-teal-100 flex items-center justify-center font-medium text-teal-700",
				avatarSizes[size],
				className
			)}
			{...props}
		>
			{src && !hasError ? (
				<img
					src={src}
					alt={alt}
					className="w-full h-full object-cover"
					onError={() => setHasError(true)}
				/>
			) : (
				<span>{initials}</span>
			)}
		</div>
	);
}

// ============ Spinner Component ============
export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
	size?: "sm" | "md" | "lg";
}

const spinnerSizes = {
	sm: "w-4 h-4",
	md: "w-6 h-6",
	lg: "w-8 h-8",
};

export function Spinner({ className, size = "md", ...props }: SpinnerProps) {
	return (
		<div
			className={cn(
				"animate-spin rounded-full border-2 border-current border-t-transparent text-teal-600",
				spinnerSizes[size],
				className
			)}
			{...props}
		/>
	);
}

// ============ Skeleton Component ============
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
	variant?: "text" | "circular" | "rectangular";
}

export function Skeleton({
	className,
	variant = "text",
	...props
}: SkeletonProps) {
	return (
		<div
			className={cn(
				"animate-pulse bg-gray-200",
				variant === "text" && "h-4 rounded",
				variant === "circular" && "rounded-full",
				variant === "rectangular" && "rounded-lg",
				className
			)}
			{...props}
		/>
	);
}

// ============ Divider Component ============
export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
	orientation?: "horizontal" | "vertical";
	label?: string;
}

export function Divider({
	className,
	orientation = "horizontal",
	label,
	...props
}: DividerProps) {
	if (orientation === "vertical") {
		return (
			<div
				className={cn("w-px bg-gray-200 self-stretch", className)}
				{...props}
			/>
		);
	}

	if (label) {
		return (
			<div className={cn("flex items-center gap-4", className)} {...props}>
				<div className="flex-1 h-px bg-gray-200" />
				<span className="text-sm text-gray-500">{label}</span>
				<div className="flex-1 h-px bg-gray-200" />
			</div>
		);
	}

	return (
		<div className={cn("h-px bg-gray-200 w-full", className)} {...props} />
	);
}

// ============ Progress Component ============
export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
	value: number;
	max?: number;
	showLabel?: boolean;
	variant?: "default" | "success" | "warning" | "error";
}

const progressVariants = {
	default: "bg-teal-500",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	error: "bg-red-500",
};

export function Progress({
	className,
	value,
	max = 100,
	showLabel = false,
	variant = "default",
	...props
}: ProgressProps) {
	const percentage = Math.min(100, Math.max(0, (value / max) * 100));

	return (
		<div className={cn("w-full", className)} {...props}>
			<div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
				<div
					className={cn(
						"h-full rounded-full transition-all duration-300",
						progressVariants[variant]
					)}
					style={{ width: `${percentage}%` }}
				/>
			</div>
			{showLabel && (
				<p className="mt-1 text-sm text-gray-600 text-right">{Math.round(percentage)}%</p>
			)}
		</div>
	);
}

// ============ Tooltip Component ============
export interface TooltipProps {
	children: React.ReactNode;
	content: React.ReactNode;
	position?: "top" | "bottom" | "left" | "right";
	className?: string;
}

export function Tooltip({
	children,
	content,
	position = "top",
	className,
}: TooltipProps) {
	const [isVisible, setIsVisible] = React.useState(false);

	const positions = {
		top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
		bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
		left: "right-full top-1/2 -translate-y-1/2 mr-2",
		right: "left-full top-1/2 -translate-y-1/2 ml-2",
	};

	return (
		<div
			className="relative inline-block"
			onMouseEnter={() => setIsVisible(true)}
			onMouseLeave={() => setIsVisible(false)}
			onClick={() => setIsVisible(!isVisible)}
		>
			{children}
			{isVisible && (
				<div
					className={cn(
						"absolute z-100 px-3 py-2 text-xs font-medium text-white bg-gray-900 rounded-lg shadow-xl min-w-[200px] w-max max-w-[280px]",
						positions[position],
						className
					)}
				>
					{content}
					<div
						className={cn(
							"absolute w-2 h-2 bg-gray-900 rotate-45",
							position === "top" && "bottom-[-4px] left-1/2 -translate-x-1/2",
							position === "bottom" && "top-[-4px] left-1/2 -translate-x-1/2",
							position === "left" && "right-[-4px] top-1/2 -translate-y-1/2",
							position === "right" && "left-[-4px] top-1/2 -translate-y-1/2"
						)}
					/>
				</div>
			)}
		</div>
	);
}

// ============ InfoTooltip Component ============
import { Info } from "lucide-react";

export function InfoTooltip({ content, className }: { content: string; className?: string }) {
	return (
		<Tooltip content={content} position="top" className={className}>
			<button type="button" className="inline-flex text-gray-400 hover:text-teal-500 transition-colors ml-1 align-middle">
				<Info className="w-4 h-4" />
			</button>
		</Tooltip>
	);
}

// ============ Alert Component ============
export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
	variant?: "info" | "success" | "warning" | "error";
	title?: string;
	icon?: React.ReactNode;
}

const alertVariants = {
	info: "bg-teal-50 border-teal-200 text-teal-800",
	success: "bg-emerald-50 border-emerald-200 text-emerald-800",
	warning: "bg-amber-50 border-amber-200 text-amber-800",
	error: "bg-red-50 border-red-200 text-red-800",
};

export function Alert({
	className,
	variant = "info",
	title,
	icon,
	children,
	...props
}: AlertProps) {
	return (
		<div
			className={cn(
				"p-4 rounded-xl border",
				alertVariants[variant],
				className
			)}
			role="alert"
			{...props}
		>
			<div className="flex gap-3">
				{icon && <div className="shrink-0">{icon}</div>}
				<div>
					{title && <h4 className="font-medium mb-1">{title}</h4>}
					<div className="text-sm">{children}</div>
				</div>
			</div>
		</div>
	);
}

// ============ Switch Component ============
export interface SwitchProps {
	checked: boolean;
	onChange: (checked: boolean) => void;
	label?: string;
	disabled?: boolean;
	size?: "sm" | "md";
}

export function Switch({
	checked,
	onChange,
	label,
	disabled = false,
	size = "md",
}: SwitchProps) {
	const sizes = {
		sm: { track: "w-8 h-4", thumb: "w-3 h-3", translate: "translate-x-4" },
		md: { track: "w-11 h-6", thumb: "w-5 h-5", translate: "translate-x-5" },
	};

	return (
		<label className="inline-flex items-center gap-3 cursor-pointer">
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				disabled={disabled}
				onClick={() => onChange(!checked)}
				className={cn(
					"relative rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2",
					sizes[size].track,
					checked ? "bg-teal-500" : "bg-gray-300",
					disabled && "opacity-50 cursor-not-allowed"
				)}
			>
				<span
					className={cn(
						"absolute top-0.5 left-0.5 bg-white rounded-full shadow transition-transform",
						sizes[size].thumb,
						checked && sizes[size].translate
					)}
				/>
			</button>
			{label && <span className="text-gray-700">{label}</span>}
		</label>
	);
}

// ============ Checkbox Component ============
export interface CheckboxProps {
	checked: boolean;
	onChange: (checked: boolean) => void;
	label?: string;
	disabled?: boolean;
	indeterminate?: boolean;
}

export function Checkbox({
	checked,
	onChange,
	label,
	disabled = false,
	indeterminate = false,
}: CheckboxProps) {
	return (
		<label className="inline-flex items-center gap-2 cursor-pointer">
			<div className="relative">
				<input
					type="checkbox"
					checked={checked}
					onChange={(e) => onChange(e.target.checked)}
					disabled={disabled}
					className={cn(
						"w-5 h-5 rounded border-2 border-gray-300 text-teal-600",
						"focus:ring-2 focus:ring-teal-500 focus:ring-offset-2",
						"checked:border-teal-600 checked:bg-teal-600",
						disabled && "opacity-50 cursor-not-allowed"
					)}
				/>
			</div>
			{label && <span className="text-gray-700">{label}</span>}
		</label>
	);
}

// ============ Radio Component ============
export interface RadioProps {
	name: string;
	value: string;
	checked: boolean;
	onChange: (value: string) => void;
	label?: string;
	disabled?: boolean;
}

export function Radio({
	name,
	value,
	checked,
	onChange,
	label,
	disabled = false,
}: RadioProps) {
	return (
		<label className="inline-flex items-center gap-2 cursor-pointer">
			<input
				type="radio"
				name={name}
				value={value}
				checked={checked}
				onChange={() => onChange(value)}
				disabled={disabled}
				className={cn(
					"w-5 h-5 border-2 border-gray-300 text-teal-600",
					"focus:ring-2 focus:ring-teal-500 focus:ring-offset-2",
					disabled && "opacity-50 cursor-not-allowed"
				)}
			/>
			{label && <span className="text-gray-700">{label}</span>}
		</label>
	);
}

// ============ Modal Component ============
export interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	children: React.ReactNode;
	size?: "sm" | "md" | "lg" | "xl";
}

const modalSizes = {
	sm: "max-w-sm",
	md: "max-w-md",
	lg: "max-w-lg",
	xl: "max-w-xl",
};

export function Modal({
	isOpen,
	onClose,
	title,
	children,
	size = "md",
}: ModalProps) {
	React.useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "unset";
		}
		return () => {
			document.body.style.overflow = "unset";
		};
	}, [isOpen]);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/50 backdrop-blur-sm"
				onClick={onClose}
			/>
			{/* Modal */}
			<div
				className={cn(
					"relative w-full bg-white rounded-2xl shadow-xl",
					modalSizes[size]
				)}
			>
				{title && (
					<div className="px-6 py-4 border-b border-gray-200">
						<h2 className="text-lg font-semibold text-gray-900">{title}</h2>
					</div>
				)}
				<div className="px-6 py-4">{children}</div>
			</div>
		</div>
	);
}

// ============ Tabs Component ============
export interface TabsProps {
	tabs: { id: string; label: string; content: React.ReactNode }[];
	defaultTab?: string;
}

export function Tabs({ tabs, defaultTab }: TabsProps) {
	const [activeTab, setActiveTab] = React.useState(defaultTab || tabs[0]?.id);

	const currentTab = tabs.find((tab) => tab.id === activeTab);

	return (
		<div>
			<div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
				{tabs.map((tab) => (
					<button
						key={tab.id}
						onClick={() => setActiveTab(tab.id)}
						className={cn(
							"flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors",
							activeTab === tab.id
								? "bg-white text-gray-900 shadow"
								: "text-gray-600 hover:text-gray-900"
						)}
					>
						{tab.label}
					</button>
				))}
			</div>
			<div className="mt-4">{currentTab?.content}</div>
		</div>
	);
}
