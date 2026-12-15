"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.getUsers = void 0;
const User_1 = __importStar(require("../models/User"));
/**
 * @route   GET /api/users
 * @desc    List all registered platform users
 * @access  Protected (ADMIN only)
 */
const getUsers = async (_req, res) => {
    try {
        const users = await User_1.default.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: users.length,
            data: users,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getUsers = getUsers;
/**
 * @route   PATCH /api/users/:id
 * @desc    Update user role or organization assignment
 * @access  Protected (ADMIN only)
 */
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, organizationId, district, phone } = req.body;
        const updates = {};
        if (role !== undefined) {
            const normalizedRole = String(role).toUpperCase().trim();
            if (!User_1.USER_ROLES.includes(normalizedRole)) {
                res.status(400).json({
                    success: false,
                    message: `Invalid role '${role}'. Allowed roles: ${User_1.USER_ROLES.join(', ')}.`,
                });
                return;
            }
            updates.role = normalizedRole;
        }
        if (organizationId !== undefined)
            updates.organizationId = String(organizationId).trim();
        if (district !== undefined)
            updates.district = String(district).trim();
        if (phone !== undefined)
            updates.phone = String(phone).trim();
        const updated = await User_1.default.findByIdAndUpdate(id, updates, {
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
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.updateUser = updateUser;
/**
 * @route   DELETE /api/users/:id
 * @desc    Remove a user account
 * @access  Protected (ADMIN only)
 */
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.user && req.user._id.toString() === id) {
            res.status(400).json({
                success: false,
                message: 'Admins cannot delete their own currently active account.',
            });
            return;
        }
        const deleted = await User_1.default.findByIdAndDelete(id);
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
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.deleteUser = deleteUser;
