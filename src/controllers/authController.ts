import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser, USER_ROLES, UserRole } from '../models/User';
import { AuthenticatedRequest, getJwtSecret } from '../middleware/authMiddleware';

/**
 * Generate signed JWT token ({ id, email, role }, expires in 7d)
 */
const generateToken = (user: IUser): string => {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

const formatUser = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  organizationId: user.organizationId,
  district: user.district,
  phone: user.phone,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user, hash password, sign JWT, return { success, token, user }
 * @access  Public
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      password,
      role = 'VOLUNTEER',
      organizationId,
      district,
      phone,
    } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
      return;
    }

    const cleanEmail = String(email).toLowerCase().trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'A user with this email address already exists.',
      });
      return;
    }

    // Normalize and validate role against allowed RBAC roles
    const requestedRole = String(role || 'VOLUNTEER').toUpperCase().trim() as UserRole;
    if (!USER_ROLES.includes(requestedRole)) {
      res.status(400).json({
        success: false,
        message: `Invalid role '${role}'. Allowed roles: ${USER_ROLES.join(', ')}.`,
      });
      return;
    }

    // Create user (password hashed automatically via UserSchema pre-save hook with bcryptjs)
    const user: IUser = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      password: String(password),
      role: requestedRole,
      organizationId: organizationId ? String(organizationId).trim() : undefined,
      district: district ? String(district).trim() : 'National HQ',
      phone: phone ? String(phone).trim() : '',
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: `${requestedRole} registered successfully`,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Verify email & password, sign JWT, return { success, token, user }
 * @access  Public
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
      return;
    }

    const cleanEmail = String(email).toLowerCase().trim();

    // Find user and explicitly select hashed password field
    const user = await User.findOne({ email: cleanEmail }).select('+password');
    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
      return;
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      });
      return;
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Authentication successful',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user profile
 * @access  Protected (verifyToken)
 */
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: formatUser(req.user),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
