"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = void 0;
const Incident_1 = __importDefault(require("../models/Incident"));
const EmergencyRequest_1 = __importDefault(require("../models/EmergencyRequest"));
const Supply_1 = __importDefault(require("../models/Supply"));
/**
 * @route   GET /api/stats
 * @desc    Get live operational disaster telemetry stats
 *          Returns activeIncidents, criticalRequests, totalIncidents, peopleAffected, supplyStockpile
 * @access  Public
 */
const getStats = async (_req, res) => {
    try {
        const [activeIncidents, totalIncidents, criticalRequests, totalRequests, affectedResult, supplyResult, criticalIncidents, resolvedIncidents,] = await Promise.all([
            // 1. Active incidents count
            Incident_1.default.countDocuments({ status: 'active' }),
            // 2. Total incidents count
            Incident_1.default.countDocuments(),
            // 3. Critical requests count (urgency is critical and not fulfilled/cancelled)
            EmergencyRequest_1.default.countDocuments({
                urgency: 'critical',
                status: { $in: ['pending', 'in-progress'] },
            }),
            // Total requests
            EmergencyRequest_1.default.countDocuments(),
            // 4. People affected total sum across incidents
            Incident_1.default.aggregate([
                {
                    $group: {
                        _id: null,
                        totalPeople: { $sum: '$affectedPeople' },
                    },
                },
            ]),
            // 5. Supply stockpile total quantity sum
            Supply_1.default.aggregate([
                {
                    $group: {
                        _id: null,
                        totalStockpile: { $sum: '$quantity' },
                        itemCount: { $sum: 1 },
                    },
                },
            ]),
            // Extra telemetry: critical severity active incidents
            Incident_1.default.countDocuments({ severity: 'critical', status: 'active' }),
            // Extra telemetry: resolved incidents
            Incident_1.default.countDocuments({ status: 'resolved' }),
        ]);
        const peopleAffected = affectedResult[0]?.totalPeople || 0;
        const supplyStockpile = supplyResult[0]?.totalStockpile || 0;
        res.status(200).json({
            success: true,
            data: {
                activeIncidents,
                criticalRequests,
                totalIncidents,
                peopleAffected,
                supplyStockpile,
                resolvedIncidents,
                criticalIncidents,
                totalRequests,
                timestamp: new Date().toISOString(),
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getStats = getStats;
