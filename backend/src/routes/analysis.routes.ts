import { Router } from "express";
import { z } from "zod";
import axios from "axios";
import prisma from "../lib/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";
import { NotFoundError, ForbiddenError, BadRequestError } from "../middleware/error-handler";

const router = Router();

// All routes require authentication
router.use(authenticate);

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || "http://localhost:8000";

// GET /analysis/history - Get analysis history (MUST be before /:analysisId)
router.get("/history", async (req: AuthenticatedRequest, res, next) => {
  try {
    const { page = "1", limit = "10" } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const profile = await prisma.businessProfile.findUnique({
      where: { userId: req.user!.userId },
      select: { id: true },
    });

    if (!profile) {
      // Return empty history if no profile yet
      return res.json({
        success: true,
        data: {
          items: [],
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: 0,
            totalPages: 0,
          },
        },
      });
    }

    const [results, total] = await Promise.all([
      prisma.analysisResult.findMany({
        where: {
          processInput: { businessProfileId: profile.id },
        },
        include: {
          processInput: { select: { periodStart: true, periodEnd: true } },
          recommendations: { orderBy: { priorityOrder: "asc" } },
        },
        orderBy: { analyzedAt: "desc" },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.analysisResult.count({
        where: {
          processInput: { businessProfileId: profile.id },
        },
      }),
    ]);

    // Transform results to match frontend expected format
    const transformedResults = results.map((result) => ({
      id: result.id,
      overallScore: result.overallScore,
      healthStatus: result.healthStatus,
      categoryScores: {
        financial: result.financialScore,
        operational: result.operationalScore,
        sales: result.salesScore,
        inventory: result.inventoryScore,
      },
      clusterProfile: {
        label: result.clusterLabel,
        description: result.clusterDescription,
      },
      identifiedIssues: result.identifiedIssues,
      strengthAreas: result.strengthAreas,
      analysisSummary: result.analysisSummary,
      analyzedAt: result.analyzedAt,
      recommendations: result.recommendations.map((rec) => ({
        id: rec.id,
        priority: rec.priorityOrder,
        category: rec.category,
        title: rec.title,
        description: rec.description,
        actionSteps: rec.actionSteps,
        expectedImpact: rec.expectedImpact,
        estimatedEffort: rec.estimatedEffort,
        estimatedTimeframe: rec.estimatedTimeframe,
        isImplemented: rec.isImplemented,
      })),
      periodStart: result.processInput.periodStart,
      periodEnd: result.processInput.periodEnd,
    }));

    res.json({
      success: true,
      data: {
        items: transformedResults,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /analysis/:processInputId - Trigger analysis
router.post("/:processInputId", async (req: AuthenticatedRequest, res, next) => {
  try {
    const { processInputId } = req.params;

    // Get process input with details
    const input = await prisma.processInput.findUnique({
      where: { id: processInputId },
      include: {
        details: true,
        businessProfile: {
          include: { user: { select: { id: true } } },
        },
      },
    });

    if (!input) {
      throw NotFoundError("Process input not found");
    }

    if (input.businessProfile.user.id !== req.user!.userId) {
      throw ForbiddenError("Access denied");
    }

    if (input.status === "processing") {
      throw BadRequestError("Analysis already in progress");
    }

    if (input.status === "analyzed") {
      throw BadRequestError("Input already analyzed");
    }

    // Update status to processing
    await prisma.processInput.update({
      where: { id: processInputId },
      data: { status: "processing" },
    });

    // Prepare data for AI engine
    const analysisPayload = {
      process_input_id: input.id,
      business_profile: {
        business_type: input.businessProfile.businessType,
        industry_sector: input.businessProfile.industrySector,
        business_scale: input.businessProfile.businessScale,
        employee_count: input.businessProfile.employeeCount,
      },
      period: {
        start: input.periodStart.toISOString(),
        end: input.periodEnd.toISOString(),
        type: input.periodType,
      },
      metrics: input.details.map((d) => ({
        category: d.category,
        metric_name: d.metricName,
        metric_value: d.metricValue,
        metric_unit: d.metricUnit,
      })),
    };

    try {
      // Call AI engine
      const startTime = Date.now();
      const aiResponse = await axios.post(
        `${AI_ENGINE_URL}/api/analyze`,
        analysisPayload,
        { timeout: 120000 } // 2 minute timeout
      );
      const processingTime = Date.now() - startTime;

      const aiResult = aiResponse.data;

      // Save analysis result
      const analysisResult = await prisma.analysisResult.create({
        data: {
          processInputId: input.id,
          overallScore: aiResult.overall_score,
          financialScore: aiResult.category_scores.financial,
          operationalScore: aiResult.category_scores.operational,
          salesScore: aiResult.category_scores.sales,
          inventoryScore: aiResult.category_scores.inventory,
          healthStatus: getHealthStatus(aiResult.overall_score),
          clusterLabel: aiResult.cluster_profile.label,
          clusterDescription: aiResult.cluster_profile.description,
          identifiedIssues: aiResult.identified_issues,
          strengthAreas: aiResult.strength_areas,
          analysisSummary: aiResult.summary,
          rawAiResponse: aiResult,
          aiModelVersion: aiResult.model_version || "1.0.0",
          processingTimeMs: processingTime,
          recommendations: {
            create: aiResult.recommendations.map((rec: any, index: number) => ({
              priorityOrder: index + 1,
              category: rec.category,
              title: rec.title,
              description: rec.description,
              actionSteps: rec.action_steps,
              expectedImpact: rec.expected_impact,
              estimatedEffort: rec.estimated_effort,
              estimatedTimeframe: rec.estimated_timeframe,
            })),
          },
        },
        include: { recommendations: true },
      });

      // Update process input status
      await prisma.processInput.update({
        where: { id: processInputId },
        data: { status: "analyzed" },
      });

      res.json({
        success: true,
        data: analysisResult,
        message: "Analysis completed successfully",
      });
    } catch (aiError) {
      // Mark as failed
      await prisma.processInput.update({
        where: { id: processInputId },
        data: { status: "failed" },
      });

      console.error("AI Engine error:", aiError);
      throw BadRequestError("Analysis failed. Please try again later.");
    }
  } catch (error) {
    next(error);
  }
});

// GET /analysis/:analysisId - Get analysis result
router.get("/:analysisId", async (req: AuthenticatedRequest, res, next) => {
  try {
    const result = await prisma.analysisResult.findUnique({
      where: { id: req.params.analysisId },
      include: {
        recommendations: { orderBy: { priorityOrder: "asc" } },
        processInput: {
          include: {
            businessProfile: { select: { userId: true } },
          },
        },
      },
    });

    if (!result) {
      throw NotFoundError("Analysis result not found");
    }

    if (result.processInput.businessProfile.userId !== req.user!.userId) {
      throw ForbiddenError("Access denied");
    }

    // Transform to match frontend expected format
    const transformedResult = {
      id: result.id,
      overallScore: result.overallScore,
      healthStatus: result.healthStatus,
      categoryScores: {
        financial: result.financialScore,
        operational: result.operationalScore,
        sales: result.salesScore,
        inventory: result.inventoryScore,
      },
      clusterProfile: {
        label: result.clusterLabel,
        description: result.clusterDescription,
      },
      identifiedIssues: result.identifiedIssues,
      strengthAreas: result.strengthAreas,
      analysisSummary: result.analysisSummary,
      analyzedAt: result.analyzedAt,
      recommendations: result.recommendations.map((rec) => ({
        id: rec.id,
        priority: rec.priorityOrder,
        category: rec.category,
        title: rec.title,
        description: rec.description,
        actionSteps: rec.actionSteps,
        expectedImpact: rec.expectedImpact,
        estimatedEffort: rec.estimatedEffort,
        estimatedTimeframe: rec.estimatedTimeframe,
        isImplemented: rec.isImplemented,
      })),
    };

    res.json({
      success: true,
      data: transformedResult,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /analysis/:analysisId/recommendations/:recommendationId
router.patch(
  "/:analysisId/recommendations/:recommendationId",
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { analysisId, recommendationId } = req.params;
      const { isImplemented, implementationNotes } = req.body;

      // Verify ownership
      const result = await prisma.analysisResult.findUnique({
        where: { id: analysisId },
        include: {
          processInput: {
            include: { businessProfile: { select: { userId: true } } },
          },
        },
      });

      if (!result) {
        throw NotFoundError("Analysis result not found");
      }

      if (result.processInput.businessProfile.userId !== req.user!.userId) {
        throw ForbiddenError("Access denied");
      }

      const recommendation = await prisma.recommendation.update({
        where: { id: recommendationId },
        data: {
          isImplemented: isImplemented ?? undefined,
          implementationNotes: implementationNotes ?? undefined,
          implementedAt: isImplemented ? new Date() : null,
        },
      });

      res.json({
        success: true,
        data: recommendation,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Helper function
function getHealthStatus(score: number): "critical" | "warning" | "stable" | "good" | "excellent" {
  if (score >= 86) return "excellent";
  if (score >= 71) return "good";
  if (score >= 51) return "stable";
  if (score >= 31) return "warning";
  return "critical";
}

export default router;
