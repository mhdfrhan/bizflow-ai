import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";
import { NotFoundError, ForbiddenError } from "../middleware/error-handler";

const router = Router();

// All routes require authentication
router.use(authenticate);

const processInputSchema = z.object({
  periodStart: z.string().transform((val) => new Date(val)),
  periodEnd: z.string().transform((val) => new Date(val)),
  periodType: z.enum(["weekly", "monthly", "quarterly"]),
  notes: z.string().optional(),
  details: z.array(
    z.object({
      category: z.enum([
        "financial",
        "operational",
        "sales",
        "inventory",
        "human_resource",
        "marketing",
      ]),
      subcategory: z.string().optional(),
      metricName: z.string(),
      metricValue: z.number(),
      metricUnit: z.string(),
      metricDescription: z.string().optional(),
      notes: z.string().optional(),
    })
  ),
  submitForAnalysis: z.boolean().default(false),
});

// GET /process-inputs
router.get("/", async (req: AuthenticatedRequest, res, next) => {
  try {
    const { page = "1", limit = "10", status } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    // Get user's business profile
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: req.user!.userId },
      select: { id: true },
    });

    if (!profile) {
      throw NotFoundError("Business profile not found. Please create one first.");
    }

    const where: any = { businessProfileId: profile.id };
    if (status) {
      where.status = status;
    }

    const [inputs, total] = await Promise.all([
      prisma.processInput.findMany({
        where,
        include: {
          _count: { select: { details: true } },
          analysisResult: { select: { id: true, overallScore: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      prisma.processInput.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        items: inputs,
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

// GET /process-inputs/:id
router.get("/:id", async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = await prisma.processInput.findUnique({
      where: { id: req.params.id },
      include: {
        details: true,
        businessProfile: { select: { userId: true } },
        analysisResult: true,
      },
    });

    if (!input) {
      throw NotFoundError("Process input not found");
    }

    // Verify ownership
    if (input.businessProfile.userId !== req.user!.userId) {
      throw ForbiddenError("Access denied");
    }

    res.json({
      success: true,
      data: input,
    });
  } catch (error) {
    next(error);
  }
});

// POST /process-inputs
router.post("/", async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = processInputSchema.parse(req.body);

    // Get user's business profile
    const profile = await prisma.businessProfile.findUnique({
      where: { userId: req.user!.userId },
      select: { id: true },
    });

    if (!profile) {
      throw NotFoundError("Business profile not found. Please create one first.");
    }

    const input = await prisma.processInput.create({
      data: {
        businessProfileId: profile.id,
        periodStart: data.periodStart,
        periodEnd: data.periodEnd,
        periodType: data.periodType,
        notes: data.notes,
        status: data.submitForAnalysis ? "submitted" : "draft",
        details: {
          create: data.details,
        },
      },
      include: {
        details: true,
      },
    });

    res.status(201).json({
      success: true,
      data: input,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /process-inputs/:id
router.put("/:id", async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = await prisma.processInput.findUnique({
      where: { id: req.params.id },
      include: {
        businessProfile: { select: { userId: true } },
      },
    });

    if (!input) {
      throw NotFoundError("Process input not found");
    }

    if (input.businessProfile.userId !== req.user!.userId) {
      throw ForbiddenError("Access denied");
    }

    if (input.status !== "draft") {
      throw ForbiddenError("Can only edit draft inputs");
    }

    const data = processInputSchema.partial().parse(req.body);

    // If details are being updated, delete old ones and create new
    if (data.details) {
      await prisma.processInputDetail.deleteMany({
        where: { processInputId: req.params.id },
      });

      await prisma.processInputDetail.createMany({
        data: data.details.map((d) => ({
          ...d,
          processInputId: req.params.id,
        })),
      });
    }

    const updated = await prisma.processInput.update({
      where: { id: req.params.id },
      data: {
        periodStart: data.periodStart,
        periodEnd: data.periodEnd,
        periodType: data.periodType,
        notes: data.notes,
      },
      include: { details: true },
    });

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /process-inputs/:id
router.delete("/:id", async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = await prisma.processInput.findUnique({
      where: { id: req.params.id },
      include: {
        businessProfile: { select: { userId: true } },
      },
    });

    if (!input) {
      throw NotFoundError("Process input not found");
    }

    if (input.businessProfile.userId !== req.user!.userId) {
      throw ForbiddenError("Access denied");
    }

    if (input.status !== "draft") {
      throw ForbiddenError("Can only delete draft inputs");
    }

    await prisma.processInput.delete({
      where: { id: req.params.id },
    });

    res.json({
      success: true,
      message: "Process input deleted",
    });
  } catch (error) {
    next(error);
  }
});

// POST /process-inputs/:id/submit
router.post("/:id/submit", async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = await prisma.processInput.findUnique({
      where: { id: req.params.id },
      include: {
        businessProfile: { select: { userId: true } },
        details: true,
      },
    });

    if (!input) {
      throw NotFoundError("Process input not found");
    }

    if (input.businessProfile.userId !== req.user!.userId) {
      throw ForbiddenError("Access denied");
    }

    if (input.status !== "draft") {
      throw ForbiddenError("Input already submitted");
    }

    if (input.details.length === 0) {
      throw ForbiddenError("Cannot submit empty input");
    }

    const updated = await prisma.processInput.update({
      where: { id: req.params.id },
      data: { status: "submitted" },
    });

    res.json({
      success: true,
      data: updated,
      message: "Input submitted for analysis",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
