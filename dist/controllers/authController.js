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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.login = exports.register = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importStar(require("../models/User"));
const authMiddleware_1 = require("../middleware/authMiddleware");
/**
 * Generate signed JWT token ({ id, email, role }, expires in 7d)
 */
const generateToken = (user) => {
    return jsonwebtoken_1.default.sign({
        id: user._id.toString(),
        email: user.email,
        role: user.role,
    }, (0, authMiddleware_1.getJwtSecret)(), { expiresIn: '7d' });
};
const formatUser = (user) => ({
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
const register = async (req, res) => {
    try {
        const { name, email, password, role = 'VOLUNTEER', organizationId, district, phone, } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password.',
            });
            return;
        }
        const cleanEmail = String(email).toLowerCase().trim();
        // Check if user already exists
        const existingUser = await User_1.default.findOne({ email: cleanEmail });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: 'A user with this email address already exists.',
            });
            return;
        }
        // Normalize and validate role against allowed RBAC roles
        const requestedRole = String(role || 'VOLUNTEER').toUpperCase().trim();
        if (!User_1.USER_ROLES.includes(requestedRole)) {
            res.status(400).json({
                success: false,
                message: `Invalid role '${role}'. Allowed roles: ${User_1.USER_ROLES.join(', ')}.`,
            });
            return;
        }
        // Create user (password hashed automatically via UserSchema pre-save hook with bcryptjs)
        const user = await User_1.default.create({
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
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.register = register;
/**
 * @route   POST /api/auth/login
 * @desc    Verify email & password, sign JWT, return { success, token, user }
 * @access  Public
 */
const login = async (req, res) => {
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
        const user = await User_1.default.findOne({ email: cleanEmail }).select('+password');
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.login = login;
/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user profile
 * @access  Protected (verifyToken)
 */
const getMe = async (req, res) => {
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getMe = getMe;
