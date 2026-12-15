import { Response } from 'express';
import User, { USER_ROLES, UserRole } from '../models/User';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

/**
 * @route   GET /api/users
 * @desc    List all registered platform users
 * @access  Protected (ADMIN only)
 */
export const getUsers = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   PATCH /api/users/:id
 * @desc    Update user role or organization assignment
 * @access  Protected (ADMIN only)
 */
export const updateUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { role, organizationId, district, phone } = req.body;

    const updates: Record<string, any> = {};

    if (role !== undefined) {
      const normalizedRole = String(role).toUpperCase().trim() as UserRole;
      if (!USER_ROLES.includes(normalizedRole)) {
        res.status(400).json({
          success: false,
          message: `Invalid role '${role}'. Allowed roles: ${USER_ROLES.join(', ')}.`,
        });
        return;
      }
      updates.role = normalizedRole;
    }

    if (organizationId !== undefined) updates.organizationId = String(organizationId).trim();
    if (district !== undefined) updates.district = String(district).trim();
    if (phone !== undefined) updates.phone = String(phone).trim();

    const updated = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      res.status(404).json({
        success: false,
        message: `User '${id}' not found.`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updated,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   DELETE /api/users/:id
 * @desc    Remove a user account
 * @access  Protected (ADMIN only)
 */
export const deleteUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (req.user && req.user._id.toString() === id) {
      res.status(400).json({
        success: false,
        message: 'Admins cannot delete their own currently active account.',
      });
      return;
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({
        success: false,
        message: `User '${id}' not found.`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'User removed successfully',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
