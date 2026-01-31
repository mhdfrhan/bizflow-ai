"use client";

import React from "react";
import { cn, getScoreLabel } from "@/lib/utils";
import { motion } from "framer-motion";

interface HealthGaugeProps {
	score: number;
	size?: "sm" | "md" | "lg";
	showLabel?: boolean;
	animated?: boolean;
}

export function HealthGauge({
	score,
	size = "md",
	showLabel = true,
	animated = true,
}: HealthGaugeProps) {
	const clampedScore = Math.max(0, Math.min(100, score));
	const percentage = (clampedScore / 100) * 180;

	const sizes = {
		sm: { width: 120, strokeWidth: 8, fontSize: 20, labelSize: 12 },
		md: { width: 180, strokeWidth: 10, fontSize: 32, labelSize: 14 },
		lg: { width: 240, strokeWidth: 12, fontSize: 44, labelSize: 16 },
	};

	const config = sizes[size];
	const radius = (config.width - config.strokeWidth * 2) / 2;
	const circumference = Math.PI * radius;

	const getColor = (score: number) => {
		if (score >= 86) return { stroke: "#8B5CF6", text: "text-purple-500" };
		if (score >= 71) return { stroke: "#10B981", text: "text-emerald-500" };
		if (score >= 51) return { stroke: "#3B82F6", text: "text-teal-500" };
		if (score >= 31) return { stroke: "#F59E0B", text: "text-amber-500" };
		return { stroke: "#EF4444", text: "text-red-500" };
	};

	const colorConfig = getColor(clampedScore);
	const label = getScoreLabel(clampedScore);

	return (
		<div className="flex flex-col items-center">
			<div className="relative" style={{ width: config.width, height: config.width / 2 + 20 }}>
				<svg
					viewBox={`0 0 ${config.width} ${config.width / 2 + 20}`}
					className="w-full h-full"
				>
					{/* Background Arc */}
					<path
						d={`M ${config.strokeWidth} ${config.width / 2} A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth} ${config.width / 2}`}
						fill="none"
						stroke="#E5E7EB"
						strokeWidth={config.strokeWidth}
						strokeLinecap="round"
					/>

					{/* Score Arc */}
					<motion.path
						d={`M ${config.strokeWidth} ${config.width / 2} A ${radius} ${radius} 0 0 1 ${config.width - config.strokeWidth} ${config.width / 2}`}
						fill="none"
						stroke={colorConfig.stroke}
						strokeWidth={config.strokeWidth}
						strokeLinecap="round"
						strokeDasharray={circumference}
						initial={{ strokeDashoffset: circumference }}
						animate={{
							strokeDashoffset: animated
								? circumference - (percentage / 180) * circumference
								: circumference - (percentage / 180) * circumference,
						}}
						transition={{ duration: 1.5, ease: "easeOut" }}
					/>
				</svg>

				{/* Score Display */}
				<div
					className="absolute inset-x-0 flex flex-col items-center justify-center"
					style={{ bottom: 0 }}
				>
					<motion.span
						className={cn("font-bold", colorConfig.text)}
						style={{ fontSize: config.fontSize }}
						initial={{ opacity: 0, scale: 0.5 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ delay: 0.5, duration: 0.5 }}
					>
						{clampedScore.toFixed(1)}
					</motion.span>
					{showLabel && (
						<motion.span
							className={cn("font-medium uppercase tracking-wide", colorConfig.text)}
							style={{ fontSize: config.labelSize }}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ delay: 0.7 }}
						>
							{label}
						</motion.span>
					)}
				</div>
			</div>
		</div>
	);
}
