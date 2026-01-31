"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CategoryScoreBarProps {
	category: string;
	score: number;
	maxScore?: number;
	color?: string;
	showPercent?: boolean;
	animated?: boolean;
}

export function CategoryScoreBar({
	category,
	score,
	maxScore = 100,
	color = "teal",
	showPercent = true,
	animated = true,
}: CategoryScoreBarProps) {
	const percentage = Math.min((score / maxScore) * 100, 100);

	const colors: Record<string, { bg: string; bar: string }> = {
		teal: { bg: "bg-teal-100", bar: "bg-gradient-to-r from-teal-500 to-teal-400" },
		teal: { bg: "bg-teal-100", bar: "bg-gradient-to-r from-teal-500 to-teal-400" },
		green: { bg: "bg-emerald-100", bar: "bg-gradient-to-r from-emerald-500 to-emerald-400" },
		purple: { bg: "bg-purple-100", bar: "bg-gradient-to-r from-purple-500 to-purple-400" },
		amber: { bg: "bg-amber-100", bar: "bg-gradient-to-r from-amber-500 to-amber-400" },
	};

	const colorConfig = colors[color] || colors.teal;

	return (
		<div className="space-y-1.5">
			<div className="flex items-center justify-between">
				<span className="text-sm font-medium text-gray-700 capitalize">
					{category}
				</span>
				{showPercent && (
					<span className="text-sm font-semibold text-gray-900">
						{score.toFixed(1)}%
					</span>
				)}
			</div>
			<div className={cn("h-2.5 rounded-full overflow-hidden", colorConfig.bg)}>
				<motion.div
					className={cn("h-full rounded-full", colorConfig.bar)}
					initial={{ width: 0 }}
					animate={{ width: animated ? `${percentage}%` : `${percentage}%` }}
					transition={{ duration: 1, ease: "easeOut" }}
				/>
			</div>
		</div>
	);
}

interface CategoryScoresCardProps {
	scores: {
		financial: number;
		operational: number;
		sales: number;
		inventory: number;
	};
}

export function CategoryScoresCard({ scores }: CategoryScoresCardProps) {
	const categories = [
		{ key: "financial", label: "Financial", color: "teal" },
		{ key: "operational", label: "Operational", color: "teal" },
		{ key: "sales", label: "Sales", color: "green" },
		{ key: "inventory", label: "Inventory", color: "purple" },
	] as const;

	return (
		<div className="space-y-4">
			{categories.map((cat, index) => (
				<motion.div
					key={cat.key}
					initial={{ opacity: 0, x: -20 }}
					animate={{ opacity: 1, x: 0 }}
					transition={{ delay: index * 0.1 }}
				>
					<CategoryScoreBar
						category={cat.label}
						score={scores[cat.key]}
						color={cat.color}
					/>
				</motion.div>
			))}
		</div>
	);
}
