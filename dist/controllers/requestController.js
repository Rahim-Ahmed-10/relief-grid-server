"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateEmergencyRequest = exports.createEmergencyRequest = exports.getEmergencyRequests = void 0;
const EmergencyRequest_1 = __importDefault(require("../models/EmergencyRequest"));
/**
 * @route   GET /api/requests
 * @desc    Get emergency requests with filtering
 * @access  Public
 */
const getEmergencyRequests = async (req, res) => {
    try {
        const { urgency, status, district, limit = '100', page = '1' } = req.query;
        const query = {};
        if (urgency && typeof urgency === 'string') {
            query.urgency = urgency.toLowerCase();
        }
        if (status && typeof status === 'string') {
            query.status = status.toLowerCase();
        }
        if (district && typeof district === 'string') {
            query.district = { $regex: new RegExp(`^${district}$`, 'i') };
        }
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.max(1, Math.min(200, parseInt(limit, 10) || 100));
        const skip = (pageNum - 1) * limitNum;
        const [total, requests] = await Promise.all([
            EmergencyRequest_1.default.countDocuments(query),
            EmergencyRequest_1.default.find(query)
                .sort({ urgency: 1, requestedAt: -1 })
                .skip(skip)
                .limit(limitNum),
        ]);
        res.status(200).json({
            success: true,
            count: requests.length,
            total,
            data: requests,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getEmergencyRequests = getEmergencyRequests;
/**
 * @route   POST /api/requests
 * @desc    Submit a new SOS Emergency Request
 * @access  Public
 */
const createEmergencyRequest = async (req, res) => {
    try {
        const { requesterName, requesterPhone, district, location, category, details, urgency, affectedPeopleCount, } = req.body;
        if (!requesterName || !requesterPhone || !district || !location || !details) {
            res.status(400).json({
                success: false,
                message: 'Please provide requesterName, requesterPhone, district, location, and details.',
            });
            return;
        }
        const request = await EmergencyRequest_1.default.create({
            requesterName: requesterName.trim(),
            requesterPhone: requesterPhone.trim(),
            district: district.trim(),
            location: location.trim(),
            category: category ? category.trim() : 'General Relief',
            details: details.trim(),
            urgency: urgency ? urgency.toLowerCase() : 'moderate',
            status: 'pending',
            affectedPeopleCount: Number(affectedPeopleCount) || 1,
        });
        res.status(201).json({
            success: true,
            message: 'Emergency SOS request registered successfully',
            data: request,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.createEmergencyRequest = createEmergencyRequest;
/**
 * @route   PATCH /api/requests/:id
 * @desc    Update request status or triage urgency
 * @access  Protected
 */
const updateEmergencyRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await EmergencyRequest_1.default.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!updated) {
            res.status(404).json({
                success: false,
                message: `Request with ID '${id}' not found.`,
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Emergency request updated successfully',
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
exports.updateEmergencyRequest = updateEmergencyRequest;
