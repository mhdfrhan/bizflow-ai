"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import {
	LayoutDashboard,
	Building2,
	FileInput,
	BarChart3,
	History,
	Settings,
	LogOut,
	Menu,
	X,
	ChevronDown,
	User,
	BookOpen,
} from "lucide-react";

interface NavItem {
	name: string;
	href?: string;
	icon: any;
	children?: { name: string; href: string }[];
}

const navigation: NavItem[] = [
	{ name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
	{ name: "Profil Bisnis", href: "/profile/business", icon: Building2 },
	{ name: "Input Data", href: "/process-input", icon: FileInput },
	{
		name: "Analisis Bisnis",
		icon: BarChart3,
		children: [
			{ name: "Hasil Analisis", href: "/analysis" },
			{ name: "Riwayat Analisis", href: "/analysis/history" },
		]
	},
	{
		name: "Panduan",
		icon: BookOpen,
		children: [
			{ name: "Penjelasan Metrik", href: "/guide/metrics" },
			{ name: "Contoh & Tahapan", href: "/guide/examples" },
		]
	},
	{ name: "Pengaturan", href: "/settings", icon: Settings },
];

function CollapsibleNavItem({ item, pathname }: { item: NavItem; pathname: string }) {
	const hasChildren = !!item.children;
	const isChildActive = hasChildren && item.children?.some(child => pathname === child.href);
	const isActive = item.href ? (pathname === item.href || pathname.startsWith(item.href + "/")) : isChildActive;
	const [isOpen, setIsOpen] = useState(isActive);

	return (
		<div>
			{item.href ? (
				<Link
					href={item.href}
					className={cn(
						"flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 w-full",
						isActive
							? "bg-teal-500/20 text-teal-400"
							: "text-gray-400 hover:bg-slate-700/50 hover:text-white"
					)}
				>
					<item.icon className="w-5 h-5" />
					{item.name}
				</Link>
			) : (
				<button
					onClick={() => setIsOpen(!isOpen)}
					className={cn(
						"flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 w-full",
						isActive ? "text-teal-400" : "text-gray-400 hover:bg-slate-700/50 hover:text-white"
					)}
				>
					<div className="flex items-center gap-3">
						<item.icon className="w-5 h-5" />
						{item.name}
					</div>
					<ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
				</button>
			)}

			<AnimatePresence>
				{hasChildren && isOpen && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: "auto", opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						className="overflow-hidden ml-6 pl-4 border-l border-slate-700 mt-1 space-y-1"
					>
						{item.children?.map((child) => {
							const isChildActive = pathname === child.href;
							return (
								<Link
									key={child.href}
									href={child.href}
									className={cn(
										"block px-4 py-2 text-sm rounded-lg transition-all duration-200",
										isChildActive
											? "text-teal-400 font-semibold"
											: "text-gray-400 hover:text-white"
									)}
								>
									{child.name}
								</Link>
							);
						})}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [userMenuOpen, setUserMenuOpen] = useState(false);
	const pathname = usePathname();
	const { user, logout } = useAuthStore();

	const handleLogout = () => {
		logout();
		window.location.href = "/login";
	};

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Mobile sidebar backdrop */}
			<AnimatePresence>
				{sidebarOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="fixed inset-0 z-40 bg-black/50 lg:hidden"
						onClick={() => setSidebarOpen(false)}
					/>
				)}
			</AnimatePresence>

			{/* Sidebar */}
			<aside
				className={cn(
					"fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-900 to-slate-800 transform transition-transform duration-300 lg:translate-x-0",
					sidebarOpen ? "translate-x-0" : "-translate-x-full"
				)}
			>
				<div className="flex flex-col h-full">
					{/* Logo */}
					<div className="flex items-center justify-between h-16 px-6 border-b border-slate-700">
						<Link href="/dashboard" className="flex items-center gap-3">
							<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
								<BarChart3 className="w-6 h-6 text-white" />
							</div>
							<span className="text-xl font-bold text-white">BizFlow AI</span>
						</Link>
						<button
							className="lg:hidden text-gray-400 hover:text-white"
							onClick={() => setSidebarOpen(false)}
						>
							<X className="w-6 h-6" />
						</button>
					</div>

					{/* Navigation */}
					<nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
						{navigation.map((item) => (
							<CollapsibleNavItem key={item.name} item={item} pathname={pathname} />
						))}
					</nav>

					{/* User section */}
					<div className="p-4 border-t border-slate-700">
						<div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-700/50">
							<div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center">
								<User className="w-5 h-5 text-teal-400" />
							</div>
							<div className="flex-1 min-w-0">
								<p className="text-sm font-medium text-white truncate">
									{user?.fullName || "User"}
								</p>
								<p className="text-xs text-gray-400 truncate">
									{user?.email || "user@email.com"}
								</p>
							</div>
						</div>
					</div>
				</div>
			</aside>

			{/* Main content */}
			<div className="lg:pl-72">
				{/* Top navbar */}
				<header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-xl border-b border-gray-200">
					<div className="flex items-center justify-between h-full px-4 sm:px-6 lg:px-8">
						<button
							className="lg:hidden p-2 text-gray-500 hover:text-gray-700"
							onClick={() => setSidebarOpen(true)}
						>
							<Menu className="w-6 h-6" />
						</button>

						<div className="flex-1 lg:flex-none" />

						{/* User dropdown */}
						<div className="relative">
							<button
								className="flex items-center gap-2 p-2 rounded-xl hover:bg-gray-100 transition-colors"
								onClick={() => setUserMenuOpen(!userMenuOpen)}
							>
								<div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center">
									<User className="w-4 h-4 text-teal-600" />
								</div>
								<span className="hidden sm:block text-sm font-medium text-gray-700">
									{user?.fullName || "User"}
								</span>
								<ChevronDown className="w-4 h-4 text-gray-400" />
							</button>

							<AnimatePresence>
								{userMenuOpen && (
									<motion.div
										initial={{ opacity: 0, y: 10 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: 10 }}
										className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2"
									>
										<Link
											href="/profile/account"
											className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
											onClick={() => setUserMenuOpen(false)}
										>
											<User className="w-4 h-4" />
											My Account
										</Link>
										<Link
											href="/settings"
											className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
											onClick={() => setUserMenuOpen(false)}
										>
											<Settings className="w-4 h-4" />
											Settings
										</Link>
										<hr className="my-2" />
										<button
											className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
											onClick={handleLogout}
										>
											<LogOut className="w-4 h-4" />
											Logout
										</button>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</div>
				</header>

				{/* Page content */}
				<main className="p-4 sm:p-6 lg:p-8">{children}</main>
			</div>
		</div>
	);
}
