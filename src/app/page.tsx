"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BarChart3,
  Brain,
  TrendingUp,
  Lightbulb,
  Shield,
  Zap,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description:
      "Algoritma machine learning menganalisis proses bisnis Anda secara mendalam",
  },
  {
    icon: BarChart3,
    title: "Health Scoring",
    description:
      "Dapatkan skor kesehatan bisnis dari 4 kategori proses utama",
  },
  {
    icon: Lightbulb,
    title: "Smart Recommendations",
    description:
      "Rekomendasi actionable dengan langkah-langkah konkret untuk improvement",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description:
      "Pantau perkembangan bisnis Anda dari waktu ke waktu",
  },
];

const benefits = [
  "Analisis proses bisnis dalam hitungan menit",
  "Identifikasi masalah dan peluang perbaikan",
  "Rekomendasi berbasis data, bukan asumsi",
  "Gratis untuk UMKM Indonesia",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/25">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">BizFlow AI</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Login
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-6">
                <Zap className="w-4 h-4" />
                AI-Powered Business Analysis
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight"
            >
              Analisis Bisnis UMKM
              <br />
              <span className="gradient-text">Berbasis Kecerdasan Buatan</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto"
            >
              BizFlow AI membantu UMKM menganalisis proses bisnis secara otomatis
              dan memberikan rekomendasi perbaikan yang actionable.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/register">
                <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Mulai Gratis
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="secondary" size="lg">
                  Pelajari Lebih Lanjut
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Hero Image/Preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-16 relative"
          >
            <div className="relative mx-auto max-w-5xl">
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-teal-500 rounded-3xl blur-3xl opacity-20" />
              <Card className="relative overflow-hidden" padding="none">
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 h-[400px] flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center mb-6">
                      <Brain className="w-12 h-12 text-white" />
                    </div>
                    <p className="text-white/80 text-lg">Dashboard Preview</p>
                    <p className="text-white/50 text-sm mt-2">
                      Visualisasi analisis bisnis akan tampil di sini
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Fitur Unggulan
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
              Solusi lengkap untuk menganalisis dan meningkatkan proses bisnis UMKM
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card hover className="h-full">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                Mengapa BizFlow AI?
              </h2>
              <p className="text-lg text-gray-300 mb-8">
                Kami membantu UMKM Indonesia mendapatkan akses ke tools analitik
                enterprise-grade secara gratis, dengan AI sebagai inti sistem.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-6 h-6 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-teal-400" />
                    </div>
                    <span className="text-gray-300">{benefit}</span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-10">
                <Link href="/register">
                  <Button size="lg" rightIcon={<ChevronRight className="w-5 h-5" />}>
                    Daftar Sekarang
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-teal-500 to-teal-500 rounded-3xl blur-3xl opacity-20" />
              <Card variant="glass" className="relative">
                <div className="flex items-center gap-4 mb-6">
                  <Shield className="w-12 h-12 text-teal-400" />
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      Aman & Terpercaya
                    </h3>
                    <p className="text-gray-600">Data Anda terenkripsi</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-700">Enkripsi End-to-End</span>
                    <CheckCircle2 className="w-5 h-5 text-teal-500" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-700">OWASP Compliant</span>
                    <CheckCircle2 className="w-5 h-5 text-teal-500" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="text-gray-700">Data Privacy</span>
                    <CheckCircle2 className="w-5 h-5 text-teal-500" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Siap Meningkatkan Bisnis Anda?
          </h2>
          <p className="text-lg text-gray-600 mb-10">
            Bergabung dengan ribuan UMKM Indonesia yang telah menggunakan BizFlow AI
          </p>
          <Link href="/register">
            <Button size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
              Mulai Analisis Gratis
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-gray-900">BizFlow AI</span>
            </div>
            <p className="text-sm text-gray-500">
              © 2024 BizFlow AI. AI-Based Business Process Analyzer for UMKM.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
