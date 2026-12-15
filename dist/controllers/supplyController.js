"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSupply = exports.createSupply = exports.getSupplies = void 0;
const Supply_1 = __importDefault(require("../models/Supply"));
/**
 * @route   GET /api/supplies
 * @desc    Get all supplies with optional filtering by category, warehouse, or status
 * @access  Public
 */
const getSupplies = async (req, res) => {
    try {
        const { category, warehouseLocation, status, search } = req.query;
        const query = {};
        if (category && typeof category === 'string') {
            query.category = { $regex: new RegExp(`^${category}$`, 'i') };
        }
        if (warehouseLocation && typeof warehouseLocation === 'string') {
            query.warehouseLocation = { $regex: new RegExp(warehouseLocation, 'i') };
        }
        if (status && typeof status === 'string') {
            query.status = { $regex: new RegExp(`^${status}$`, 'i') };
        }
        if (search && typeof search === 'string' && search.trim()) {
            const searchRegex = { $regex: search.trim(), $options: 'i' };
            query.$or = [
                { itemName: searchRegex },
                { category: searchRegex },
                { warehouseLocation: searchRegex },
            ];
        }
        const supplies = await Supply_1.default.find(query).sort({ category: 1, itemName: 1 });
        res.status(200).json({
            success: true,
            count: supplies.length,
            data: supplies,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getSupplies = getSupplies;
/**
 * @route   POST /api/supplies
 * @desc    Add a new supply stockpile item
 * @access  Public (or Protected)
 */
const createSupply = async (req, res) => {
    try {
        const { itemName, category, quantity, unit, warehouseLocation, status } = req.body;
        if (!itemName || !category || quantity === undefined || !unit || !warehouseLocation) {
            res.status(400).json({
                success: false,
                message: 'Please provide itemName, category, quantity, unit, and warehouseLocation.',
            });
            return;
        }
        const supply = await Supply_1.default.create({
            itemName: itemName.trim(),
            category: category.trim(),
            quantity: Number(quantity) || 0,
            unit: unit.trim(),
            warehouseLocation: warehouseLocation.trim(),
            status: status ? status.trim() : 'Available',
        });
        res.status(201).json({
            success: true,
            message: 'Supply item added successfully',
            data: supply,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.createSupply = createSupply;
/**
 * @route   PATCH /api/supplies/:id
 * @desc    Update supply quantity or status
 * @access  Protected
 */
const updateSupply = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await Supply_1.default.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!updated) {
            res.status(404).json({
                success: false,
                message: `Supply item with ID '${id}' not found.`,
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Supply item updated successfully',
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
exports.updateSupply = updateSupply;
