"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIncidentById = exports.updateIncident = exports.createIncident = exports.getIncidents = void 0;
const Incident_1 = __importDefault(require("../models/Incident"));
/**
 * @route   GET /api/incidents
 * @desc    Get all disaster incidents with optional filtering & search
 * @access  Public
 */
const getIncidents = async (req, res) => {
    try {
        const { status, severity, district, search, limit = '50', page = '1' } = req.query;
        const query = {};
        // Filter by status (active | resolved)
        if (status && typeof status === 'string') {
            query.status = status.toLowerCase();
        }
        // Filter by severity (critical | high | moderate)
        if (severity && typeof severity === 'string') {
            query.severity = severity.toLowerCase();
        }
        // Filter by district
        if (district && typeof district === 'string') {
            query.district = { $regex: new RegExp(`^${district}$`, 'i') };
        }
        // Text search in title, description, or district
        if (search && typeof search === 'string' && search.trim()) {
            const searchRegex = { $regex: search.trim(), $options: 'i' };
            query.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { district: searchRegex },
                { location: searchRegex },
            ];
        }
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
        const skip = (pageNum - 1) * limitNum;
        const [total, incidents] = await Promise.all([
            Incident_1.default.countDocuments(query),
            Incident_1.default.find(query)
                .sort({ reportedAt: -1, createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
        ]);
        res.status(200).json({
            success: true,
            count: incidents.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: incidents,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getIncidents = getIncidents;
/**
 * @route   POST /api/incidents
 * @desc    Report a new disaster incident
 * @access  Public (or Protected by Coordinator)
 */
const createIncident = async (req, res) => {
    try {
        const { title, description, district, location, severity, status, affectedPeople, reportedAt } = req.body;
        if (!title || !description || !district) {
            res.status(400).json({
                success: false,
                message: 'Please provide title, description, and district.',
            });
            return;
        }
        const incident = await Incident_1.default.create({
            title: title.trim(),
            description: description.trim(),
            district: district.trim(),
            location: location ? location.trim() : district.trim(),
            severity: severity ? severity.toLowerCase() : 'moderate',
            status: status ? status.toLowerCase() : 'active',
            affectedPeople: typeof affectedPeople === 'number' ? affectedPeople : 0,
            reportedAt: reportedAt ? new Date(reportedAt) : new Date(),
        });
        res.status(201).json({
            success: true,
            message: 'Incident reported successfully',
            data: incident,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.createIncident = createIncident;
/**
 * @route   PATCH /api/incidents/:id
 * @desc    Update incident details or resolve status
 * @access  Protected
 */
const updateIncident = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = { ...req.body };
        // Normalize severity if provided
        if (updates.severity && typeof updates.severity === 'string') {
            updates.severity = updates.severity.toLowerCase();
        }
        // Normalize status if provided
        if (updates.status && typeof updates.status === 'string') {
            updates.status = updates.status.toLowerCase();
        }
        const updatedIncident = await Incident_1.default.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        });
        if (!updatedIncident) {
            res.status(404).json({
                success: false,
                message: `Incident with ID '${id}' not found.`,
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Incident updated successfully',
            data: updatedIncident,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.updateIncident = updateIncident;
/**
 * @route   GET /api/incidents/:id
 * @desc    Get single incident details
 * @access  Public
 */
const getIncidentById = async (req, res) => {
    try {
        const { id } = req.params;
        const incident = await Incident_1.default.findById(id);
        if (!incident) {
            res.status(404).json({
                success: false,
                message: `Incident with ID '${id}' not found.`,
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: incident,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getIncidentById = getIncidentById;
