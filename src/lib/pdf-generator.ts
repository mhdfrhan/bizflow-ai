import { jsPDF } from "jspdf";
import { AnalysisResult, StrengthArea, IdentifiedIssue, ActionStep } from "@/types";

interface GeneratePdfOptions {
  analysis: AnalysisResult;
  businessName?: string;
}

export async function generateAnalysisPdf({
  analysis,
  businessName = "Bisnis",
}: GeneratePdfOptions): Promise<void> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Helper functions
  const addText = (text: string, fontSize: number, style: "normal" | "bold" = "normal", color: [number, number, number] = [0, 0, 0]) => {
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", style);
    doc.setTextColor(...color);
    
    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize * 0.4) + 4;
  };

  const addLine = () => {
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;
  };

  const addSpace = (space: number) => {
    y += space;
  };

  const checkPageBreak = (needed: number = 40) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
  };

  const getHealthLabel = (status: string) => {
    switch (status) {
      case "excellent": return "Sangat Baik";
      case "good": return "Baik";
      case "stable": return "Stabil";
      case "warning": return "Perlu Perhatian";
      case "critical": return "Kritis";
      default: return status;
    }
  };

  const getHealthColor = (status: string): [number, number, number] => {
    switch (status) {
      case "excellent":
      case "good":
        return [16, 185, 129]; // emerald
      case "stable":
      case "warning":
        return [245, 158, 11]; // amber
      case "critical":
        return [239, 68, 68]; // red
      default:
        return [107, 114, 128]; // gray
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // === HEADER ===
  doc.setFillColor(15, 118, 110); // teal-700
  doc.rect(0, 0, pageWidth, 45, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("BizFlow AI", margin, 20);

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Laporan Analisis Bisnis", margin, 30);

  doc.setFontSize(10);
  doc.text(`Dibuat: ${formatDate(new Date().toISOString())}`, margin, 38);

  y = 60;

  // === BUSINESS INFO ===
  addText(businessName, 18, "bold");
  addText(`Analisis: ${formatDate(analysis.analyzedAt)}`, 10, "normal", [107, 114, 128]);
  addSpace(8);
  addLine();
  addSpace(4);

  // === HEALTH SCORE ===
  checkPageBreak(60);
  addText("Skor Kesehatan Bisnis", 14, "bold");
  addSpace(4);

  // Big score
  doc.setFontSize(48);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...getHealthColor(analysis.healthStatus));
  doc.text(analysis.overallScore.toFixed(1), margin, y + 15);

  // Health status badge
  doc.setFontSize(12);
  doc.text(`Status: ${getHealthLabel(analysis.healthStatus)}`, margin + 50, y + 5);

  y += 25;
  addSpace(8);

  // === CATEGORY SCORES ===
  checkPageBreak(60);
  addText("Skor Per Kategori", 14, "bold");
  addSpace(4);

  const categories = [
    { name: "Keuangan", score: analysis.categoryScores?.financial },
    { name: "Operasional", score: analysis.categoryScores?.operational },
    { name: "Penjualan", score: analysis.categoryScores?.sales },
    { name: "Inventori", score: analysis.categoryScores?.inventory },
  ];

  const colWidth = contentWidth / 4;
  categories.forEach((cat, i) => {
    const x = margin + i * colWidth;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(107, 114, 128);
    doc.text(cat.name, x, y);

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    const score = cat.score ?? 0;
    if (score >= 70) {
      doc.setTextColor(16, 185, 129);
    } else if (score >= 50) {
      doc.setTextColor(245, 158, 11);
    } else {
      doc.setTextColor(239, 68, 68);
    }
    doc.text(score.toFixed(0), x, y + 10);
  });

  y += 20;
  addSpace(8);
  addLine();
  addSpace(4);

  // === SUMMARY ===
  if (analysis.analysisSummary) {
    checkPageBreak(40);
    addText("Ringkasan Analisis", 14, "bold");
    addSpace(4);
    addText(analysis.analysisSummary, 10, "normal", [55, 65, 81]);
    addSpace(8);
    addLine();
    addSpace(4);
  }

  // === STRENGTHS ===
  if (analysis.strengthAreas && analysis.strengthAreas.length > 0) {
    checkPageBreak(40);
    addText("Kekuatan Bisnis", 14, "bold");
    addSpace(4);
    
    analysis.strengthAreas.forEach((strength: StrengthArea) => {
      checkPageBreak(25);
      addText(`✓ ${strength.title}`, 10, "bold", [16, 185, 129]);
      addText(strength.description, 9, "normal", [75, 85, 99]);
      addSpace(2);
    });
    addSpace(4);
    addLine();
    addSpace(4);
  }

  // === ISSUES ===
  if (analysis.identifiedIssues && analysis.identifiedIssues.length > 0) {
    checkPageBreak(40);
    addText("Masalah yang Teridentifikasi", 14, "bold");
    addSpace(4);
    
    analysis.identifiedIssues.forEach((issue: IdentifiedIssue) => {
      checkPageBreak(25);
      addText(`• ${issue.title}`, 10, "bold", [239, 68, 68]);
      addText(issue.description, 9, "normal", [75, 85, 99]);
      addSpace(2);
    });
    addSpace(4);
    addLine();
    addSpace(4);
  }

  // === RECOMMENDATIONS ===
  if (analysis.recommendations && analysis.recommendations.length > 0) {
    checkPageBreak(40);
    addText("Rekomendasi Perbaikan", 14, "bold");
    addSpace(8);

    analysis.recommendations.forEach((rec, index) => {
      checkPageBreak(50);
      
      // Priority badge
      doc.setFillColor(15, 118, 110);
      doc.roundedRect(margin, y - 4, 25, 8, 2, 2, "F");
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      doc.text(`#${index + 1}`, margin + 4, y + 1);
      
      // Category
      doc.setTextColor(107, 114, 128);
      doc.setFont("helvetica", "normal");
      doc.text(rec.category.toUpperCase(), margin + 30, y + 1);
      
      y += 10;
      
      // Title
      addText(rec.title, 12, "bold");
      
      // Description
      addText(rec.description, 10, "normal", [55, 65, 81]);
      
      // Action steps
      if (rec.actionSteps && rec.actionSteps.length > 0) {
        addText("Langkah-langkah:", 10, "bold", [55, 65, 81]);
        rec.actionSteps.forEach((step: ActionStep, i: number) => {
          checkPageBreak(10);
          addText(`  ${i + 1}. ${step.action}`, 9, "normal", [75, 85, 99]);
        });
      }
      
      // Expected impact & effort
      if (rec.expectedImpact) {
        addText(`Dampak: ${rec.expectedImpact}`, 9, "normal", [16, 185, 129]);
      }
      if (rec.estimatedEffort) {
        addText(`Usaha: ${rec.estimatedEffort}`, 9, "normal", [107, 114, 128]);
      }
      if (rec.estimatedTimeframe) {
        addText(`Estimasi Waktu: ${rec.estimatedTimeframe}`, 9, "normal", [107, 114, 128]);
      }
      
      addSpace(8);
    });
  }

  // === FOOTER ===
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Halaman ${i} dari ${pageCount} | Generated by BizFlow AI`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  // Save the PDF
  const filename = `BizFlow_Analysis_${formatDate(analysis.analyzedAt).replace(/\s/g, "_")}.pdf`;
  doc.save(filename);
}
