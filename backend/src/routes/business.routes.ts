import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";
import { NotFoundError, ConflictError } from "../middleware/error-handler";

const router = Router();

// All routes require authentication
router.use(authenticate);

const businessProfileSchema = z.object({
  businessName: z.string().min(2).max(200),
  businessType: z.enum(["individual", "cv", "pt", "ud", "cooperative", "other"]),
  industrySector: z.string().min(1),
  businessScale: z.enum(["micro", "small", "medium"]),
  employeeCount: z.number().int().min(0).default(0),
  monthlyRevenueRange: z.enum([
    "below_10m",
    "10m_50m",
    "50m_100m",
    "100m_300m",
    "300m_500m",
    "above_500m",
  ]),
  locationCity: z.string().min(1),
  locationProvince: z.string().min(1),
  establishedYear: z.number().int().min(1900).max(new Date().getFullYear()),
  businessDescription: z.string().optional(),
  mainProducts: z.string().optional(),
  targetMarket: z.string().optional(),
  hasOnlinePresence: z.boolean().default(false),
  onlinePlatforms: z.array(z.string()).default([]),
});

// GET /business-profile
router.get("/", async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: req.user!.userId },
    });

    // Return null data if no profile yet (not 404)
    res.json({
      success: true,
      data: profile || null,
    });
  } catch (error) {
    next(error);
  }
});

// POST /business-profile
router.post("/", async (req: AuthenticatedRequest, res, next) => {
  try {
    // Check if profile already exists
    const existingProfile = await prisma.businessProfile.findUnique({
      where: { userId: req.user!.userId },
    });

    if (existingProfile) {
      throw ConflictError("Business profile already exists. Use PUT to update.");
    }

    const data = businessProfileSchema.parse(req.body);

    const profile = await prisma.businessProfile.create({
      data: {
        ...data,
        monthlyRevenueRange: data.monthlyRevenueRange.replace(
          /^(\d)/,
          "r_$1"
        ) as any,
        userId: req.user!.userId,
      },
    });

    res.status(201).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /business-profile
router.put("/", async (req: AuthenticatedRequest, res, next) => {
  try {
    // Check if profile exists
    const existingProfile = await prisma.businessProfile.findUnique({
      where: { userId: req.user!.userId },
    });

    if (!existingProfile) {
      throw NotFoundError("Business profile not found. Use POST to create.");
    }

    const data = businessProfileSchema.partial().parse(req.body);

    const profile = await prisma.businessProfile.update({
      where: { userId: req.user!.userId },
      data: data.monthlyRevenueRange
        ? {
            ...data,
            monthlyRevenueRange: data.monthlyRevenueRange.replace(
              /^(\d)/,
              "r_$1"
            ) as any,
          }
        : data,
    });

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
