import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import prisma from "../lib/prisma";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";
import { BadRequestError, NotFoundError } from "../middleware/error-handler";

const router = Router();

// All routes require authentication
router.use(authenticate);

const updateUserSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and number"
    ),
});

// GET /users/me
router.get("/me", async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
        businessProfile: {
          select: {
            id: true,
            businessName: true,
            businessType: true,
          },
        },
      },
    });

    if (!user) {
      throw NotFoundError("User not found");
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /users/me
router.put("/me", async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = updateUserSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /users/me/password
router.put("/me/password", async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = changePasswordSchema.parse(req.body);

    // Get current user with password
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
    });

    if (!user) {
      throw NotFoundError("User not found");
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(
      data.currentPassword,
      user.passwordHash
    );

    if (!isValidPassword) {
      throw BadRequestError("Current password is incorrect");
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(data.newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: req.user!.userId },
      data: { passwordHash: newPasswordHash },
    });

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
