import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { InfoTooltip } from "./common";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	error?: string;
	helperText?: string;
	leftIcon?: React.ReactNode;
	rightIcon?: React.ReactNode;
	info?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
	(
		{ className, label, error, helperText, leftIcon, rightIcon, id, info, ...props },
		ref
	) => {
		const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

		return (
			<div className="w-full">
				{label && (
					<div className="flex items-center gap-1 mb-1.5">
						<label
							htmlFor={inputId}
							className="block text-sm font-medium text-gray-700"
						>
							{label}
						</label>
						{info && <InfoTooltip content={info} />}
					</div>
				)}
				<div className="relative">
					{leftIcon && (
						<div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
							{leftIcon}
						</div>
					)}
					<input
						id={inputId}
						ref={ref}
						className={cn(
							"w-full px-4 py-3 rounded-xl border bg-white text-gray-900",
							"placeholder:text-gray-400",
							"transition-all duration-200",
							"focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent",
							"disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed",
							leftIcon && "pl-10",
							rightIcon && "pr-10",
							error
								? "border-red-300 focus:ring-red-500"
								: "border-gray-200 hover:border-gray-300",
							className
						)}
						{...props}
					/>
					{rightIcon && (
						<div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
							{rightIcon}
						</div>
					)}
				</div>
				{error && (
					<p className="mt-1.5 text-sm text-red-500">{error}</p>
				)}
				{helperText && !error && (
					<p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
				)}
			</div>
		);
	}
);

Input.displayName = "Input";

interface TextareaProps
	extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
	label?: string;
	error?: string;
	helperText?: string;
	info?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ className, label, error, helperText, id, info, ...props }, ref) => {
		const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

		return (
			<div className="w-full">
				{label && (
					<div className="flex items-center gap-1 mb-1.5">
						<label
							htmlFor={inputId}
							className="block text-sm font-medium text-gray-700"
						>
							{label}
						</label>
						{info && <InfoTooltip content={info} />}
					</div>
				)}
				<textarea
					id={inputId}
					ref={ref}
					className={cn(
						"w-full px-4 py-3 rounded-xl border bg-white text-gray-900",
						"placeholder:text-gray-400",
						"transition-all duration-200",
						"focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent",
						"disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed",
						"resize-none min-h-[120px]",
						error
							? "border-red-300 focus:ring-red-500"
							: "border-gray-200 hover:border-gray-300",
						className
					)}
					{...props}
				/>
				{error && (
					<p className="mt-1.5 text-sm text-red-500">{error}</p>
				)}
				{helperText && !error && (
					<p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
				)}
			</div>
		);
	}
);

Textarea.displayName = "Textarea";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
	label?: string;
	error?: string;
	helperText?: string;
	options: { value: string; label: string }[];
	placeholder?: string;
	info?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
	(
		{ className, label, error, helperText, options, placeholder, id, info, ...props },
		ref
	) => {
		const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

		return (
			<div className="w-full">
				{label && (
					<div className="flex items-center gap-1 mb-1.5">
						<label
							htmlFor={inputId}
							className="block text-sm font-medium text-gray-700"
						>
							{label}
						</label>
						{info && <InfoTooltip content={info} />}
					</div>
				)}
				<select
					id={inputId}
					ref={ref}
					className={cn(
						"w-full px-4 py-3 rounded-xl border bg-white text-gray-900",
						"transition-all duration-200",
						"focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent",
						"disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed",
						error
							? "border-red-300 focus:ring-red-500"
							: "border-gray-200 hover:border-gray-300",
						className
					)}
					{...props}
				>
					{placeholder && (
						<option value="" disabled>
							{placeholder}
						</option>
					)}
					{options.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
				{error && (
					<p className="mt-1.5 text-sm text-red-500">{error}</p>
				)}
				{helperText && !error && (
					<p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
				)}
			</div>
		);
	}
);

Select.displayName = "Select";
