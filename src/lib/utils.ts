import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function getHealthStatusColor(status: string): string {
  const colors: Record<string, string> = {
    critical: "text-red-500",
    warning: "text-amber-500",
    stable: "text-teal-500",
    good: "text-emerald-500",
    excellent: "text-purple-500",
  };
  return colors[status] || "text-gray-500";
}

export function getHealthStatusBgColor(status: string): string {
  const colors: Record<string, string> = {
    critical: "bg-red-500/10",
    warning: "bg-amber-500/10",
    stable: "bg-teal-500/10",
    good: "bg-emerald-500/10",
    excellent: "bg-purple-500/10",
  };
  return colors[status] || "bg-gray-500/10";
}

export function getScoreLabel(score: number): string {
  if (score >= 86) return "Excellent";
  if (score >= 71) return "Good";
  if (score >= 51) return "Stable";
  if (score >= 31) return "Warning";
  return "Critical";
}
