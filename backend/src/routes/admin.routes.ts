import { Router } from "express";
import prisma from "../lib/prisma";
import { authenticate, authorize, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize("admin"));

// GET /admin/users
router.get("/users", async (req: AuthenticatedRequest, res, next) => {
  try {
    const { page = "1", limit = "20", search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: "insensitive" } },
        { fullName: { contains: search as string, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          isVerified: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          businessProfile: {
            select: { businessName: true, businessType: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        items: users,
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

// GET /admin/analytics
router.get("/analytics", async (req: AuthenticatedRequest, res, next) => {
  try {
    const [
      totalUsers,
      totalBusinessProfiles,
      totalAnalyses,
      analysisThisMonth,
      usersByRole,
      profilesByScale,
      avgScore,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.businessProfile.count(),
      prisma.analysisResult.count(),
      prisma.analysisResult.count({
        where: {
          analyzedAt: {
            gte: new Date(new Date().setDate(1)), // First day of month
          },
        },
      }),
      prisma.user.groupBy({
        by: ["role"],
        _count: true,
      }),
      prisma.businessProfile.groupBy({
        by: ["businessScale"],
        _count: true,
      }),
      prisma.analysisResult.aggregate({
        _avg: { overallScore: true },
      }),
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalBusinessProfiles,
          totalAnalyses,
          analysisThisMonth,
          averageHealthScore: avgScore._avg.overallScore?.toFixed(2) || 0,
        },
        usersByRole: usersByRole.reduce(
          (acc, item) => ({ ...acc, [item.role]: item._count }),
          {}
        ),
        profilesByScale: profilesByScale.reduce(
          (acc, item) => ({ ...acc, [item.businessScale]: item._count }),
          {}
        ),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
