import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import prisma from "../lib/prisma";
import { BadRequestError, ConflictError, UnauthorizedError } from "../middleware/error-handler";
import { authenticate, AuthenticatedRequest } from "../middleware/auth";

const router = Router();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and number"
    ),
  fullName: z.string().min(2, "Name must be at least 2 characters").max(100),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

// Generate tokens
function generateTokens(userId: string, email: string, role: string) {
  const accessToken = jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );

  const refreshToken = uuidv4();

  return { accessToken, refreshToken };
}

// POST /auth/register
router.post("/register", async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw ConflictError("Email already registered");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      data: { user },
      message: "Registration successful",
    });
  } catch (error) {
    next(error);
  }
});

// POST /auth/login
router.post("/login", async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw UnauthorizedError("Invalid email or password");
    }

    if (!user.isActive) {
      throw UnauthorizedError("Account is inactive");
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(data.password, user.passwordHash);

    if (!isValidPassword) {
      throw UnauthorizedError("Invalid email or password");
    }

    // Generate tokens
    const tokens = generateTokens(user.id, user.email, user.role);

    // Update user with refresh token and last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken: tokens.refreshToken,
        lastLoginAt: new Date(),
      },
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
        },
        tokens: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /auth/refresh
router.post("/refresh", async (req, res, next) => {
  try {
    const data = refreshSchema.parse(req.body);

    // Find user with this refresh token
    const user = await prisma.user.findFirst({
      where: { refreshToken: data.refreshToken },
    });

    if (!user) {
      throw UnauthorizedError("Invalid refresh token");
    }

    if (!user.isActive) {
      throw UnauthorizedError("Account is inactive");
    }

    // Generate new tokens
    const tokens = generateTokens(user.id, user.email, user.role);

    // Update refresh token
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    res.json({
      success: true,
      data: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /auth/logout
router.post("/logout", authenticate, async (req: AuthenticatedRequest, res, next) => {
  try {
    // Clear refresh token
    await prisma.user.update({
      where: { id: req.user!.userId },
      data: { refreshToken: null },
    });

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
});

// POST /auth/forgot-password
router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      throw BadRequestError("Email is required");
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return success to prevent email enumeration
    res.json({
      success: true,
      message: "If the email exists, a reset link has been sent",
    });

    // TODO: Implement email sending
    if (user) {
      // Generate reset token and send email
      console.log(`[TODO] Send password reset email to ${email}`);
    }
  } catch (error) {
    next(error);
  }
});

export default router;
