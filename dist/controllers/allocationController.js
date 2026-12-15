"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAllocation = exports.createAllocation = exports.getAllocations = void 0;
const Allocation_1 = __importDefault(require("../models/Allocation"));
const Supply_1 = __importDefault(require("../models/Supply"));
/**
 * @route   GET /api/allocations
 * @desc    List supply dispatch allocations
 * @access  Protected (ADMIN, COORDINATOR, ORGANIZATION)
 */
const getAllocations = async (_req, res) => {
    try {
        const allocations = await Allocation_1.default.find()
            .populate('supplyId', 'itemName category unit warehouseLocation')
            .populate('allocatedBy', 'name email role')
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: allocations.length,
            data: allocations,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getAllocations = getAllocations;
/**
 * @route   POST /api/allocations
 * @desc    Allocate relief supply stock safely (prevents over-allocation)
 * @access  Protected (ADMIN, COORDINATOR, ORGANIZATION)
 */
const createAllocation = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required.' });
            return;
        }
        const { supplyId, quantity, allocatedTo, district, incidentId, notes } = req.body;
        const allocQty = Number(quantity);
        if (!supplyId || !allocatedTo || !district || !allocQty || allocQty < 1) {
            res.status(400).json({
                success: false,
                message: 'Please provide supplyId, positive quantity, allocatedTo, and district.',
            });
            return;
        }
        // Atomic conditional decrement to guarantee zero over-allocation
        const supply = await Supply_1.default.findOneAndUpdate({ _id: supplyId, quantity: { $gte: allocQty } }, { $inc: { quantity: -allocQty } }, { new: true });
        if (!supply) {
            const existing = await Supply_1.default.findById(supplyId);
            if (!existing) {
                res.status(404).json({ success: false, message: `Supply item '${supplyId}' not found.` });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: `Insufficient stock for '${existing.itemName}': requested ${allocQty}, available ${existing.quantity}.`,
                });
            }
            return;
        }
        if (supply.quantity === 0 && supply.status !== 'Depleted') {
            supply.status = 'Depleted';
            await supply.save();
        }
        const allocation = await Allocation_1.default.create({
            supplyId: supply._id,
            itemName: supply.itemName,
            quantity: allocQty,
            allocatedTo: String(allocatedTo).trim(),
            district: String(district).trim(),
            incidentId: incidentId || undefined,
            status: 'in-transit',
            allocatedBy: req.user._id,
            notes: notes ? String(notes).trim() : '',
        });
        res.status(201).json({
            success: true,
            message: `Allocated ${allocQty} ${supply.unit} of ${supply.itemName} to ${allocatedTo}`,
            data: allocation,
            remainingStock: supply.quantity,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.createAllocation = createAllocation;
/**
 * @route   PATCH /api/allocations/:id
 * @desc    Update allocation dispatch status
 * @access  Protected (ADMIN, COORDINATOR, ORGANIZATION)
 */
const updateAllocation = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;
        const updated = await Allocation_1.default.findByIdAndUpdate(id, {
            ...(status && { status: String(status).toLowerCase() }),
            ...(notes !== undefined && { notes: String(notes).trim() }),
        }, { new: true, runValidators: true });
        if (!updated) {
            res.status(404).json({
                success: false,
                message: `Allocation '${id}' not found.`,
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Allocation updated successfully',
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
exports.updateAllocation = updateAllocation;
