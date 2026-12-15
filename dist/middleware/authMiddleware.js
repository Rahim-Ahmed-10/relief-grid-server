"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminOnly = exports.protect = exports.authorizeRoles = exports.verifyToken = exports.getJwtSecret = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET environment variable is not configured.');
    }
    return secret;
};
exports.getJwtSecret = getJwtSecret;
/**
 * Verify JWT Bearer token from Authorization header and attach req.user
 */
const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            success: false,
            message: 'Access denied. Authorization Bearer token missing.',
        });
        return;
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        res.status(401).json({
            success: false,
            message: 'Access denied. Authentication token missing.',
        });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, (0, exports.getJwtSecret)());
        const user = await User_1.default.findById(decoded.id);
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid session. User no longer exists.',
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: error instanceof jsonwebtoken_1.default.TokenExpiredError
                ? 'Authentication token has expired.'
                : 'Invalid authentication token.',
        });
    }
};
exports.verifyToken = verifyToken;
/**
 * Role-Based Access Control middleware factory.
 * Blocks requests whose authenticated user role is not in allowedRoles with 403 Forbidden.
 */
const authorizeRoles = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        const userRole = String(req.user.role || '').toUpperCase();
        if (!normalizedAllowed.includes(userRole)) {
            res.status(403).json({
                success: false,
                message: `Forbidden. Role '${userRole}' is not authorized to perform this action. Allowed roles: ${normalizedAllowed.join(', ')}.`,
            });
            return;
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
// Backwards-compatible aliases
exports.protect = exports.verifyToken;
exports.adminOnly = (0, exports.authorizeRoles)('ADMIN');
