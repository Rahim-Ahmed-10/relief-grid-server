"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateShelter = exports.createShelter = exports.getShelters = void 0;
const Shelter_1 = __importDefault(require("../models/Shelter"));
/**
 * @route   GET /api/shelters
 * @desc    List emergency shelters with optional district/status filter
 * @access  Public
 */
const getShelters = async (req, res) => {
    try {
        const { district, status } = req.query;
        const query = {};
        if (district && typeof district === 'string') {
            query.district = { $regex: new RegExp(`^${district}$`, 'i') };
        }
        if (status && typeof status === 'string') {
            query.status = status.toLowerCase();
        }
        const shelters = await Shelter_1.default.find(query).sort({ district: 1, name: 1 });
        res.status(200).json({
            success: true,
            count: shelters.length,
            data: shelters,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
exports.getShelters = getShelters;
/**
 * @route   POST /api/shelters
 * @desc    Register a new emergency shelter
 * @access  Protected (ADMIN, COORDINATOR, SHELTER_MANAGER)
 */
const createShelter = async (req, res) => {
    try {
        const { name, district, location, capacity, currentOccupancy = 0, status, managerName, contactPhone, facilities } = req.body;
        if (!name || !district || !location || capacity === undefined) {
            res.status(400).json({
                success: false,
                message: 'Please provide name, district, location, and capacity.',
            });
            return;
        }
        const capNum = Number(capacity);
        const occNum = Number(currentOccupancy);
        if (occNum < 0 || occNum > capNum) {
            res.status(400).json({
                success: false,
                message: `Invalid occupancy (${occNum}) for shelter capacity (${capNum}).`,
            });
            return;
        }
        const shelter = await Shelter_1.default.create({
            name: String(name).trim(),
            district: String(district).trim(),
            location: String(location).trim(),
            capacity: capNum,
            currentOccupancy: occNum,
            status: status || (occNum >= capNum ? 'full' : 'open'),
            managerName: managerName ? String(managerName).trim() : '',
            contactPhone: contactPhone ? String(contactPhone).trim() : '',
            facilities: Array.isArray(facilities) ? facilities : [],
        });
        res.status(201).json({
            success: true,
            message: 'Shelter created successfully',
            data: shelter,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.createShelter = createShelter;
/**
 * @route   PATCH /api/shelters/:id
 * @desc    Update shelter occupancy or operational status
 * @access  Protected (ADMIN, COORDINATOR, SHELTER_MANAGER)
 */
const updateShelter = async (req, res) => {
    try {
        const { id } = req.params;
        const shelter = await Shelter_1.default.findById(id);
        if (!shelter) {
            res.status(404).json({
                success: false,
                message: `Shelter with ID '${id}' not found.`,
            });
            return;
        }
        const nextCapacity = req.body.capacity !== undefined ? Number(req.body.capacity) : shelter.capacity;
        const nextOccupancy = req.body.currentOccupancy !== undefined ? Number(req.body.currentOccupancy) : shelter.currentOccupancy;
        if (Number.isNaN(nextCapacity) || nextCapacity < 1) {
            res.status(400).json({ success: false, message: 'Capacity must be at least 1.' });
            return;
        }
        if (Number.isNaN(nextOccupancy) || nextOccupancy < 0 || nextOccupancy > nextCapacity) {
            res.status(400).json({
                success: false,
                message: `Occupancy invariant violated: occupancy (${nextOccupancy}) must be between 0 and capacity (${nextCapacity}).`,
            });
            return;
        }
        shelter.capacity = nextCapacity;
        shelter.currentOccupancy = nextOccupancy;
        if (req.body.status) {
            shelter.status = req.body.status;
        }
        else if (shelter.status !== 'closed') {
            shelter.status = nextOccupancy >= nextCapacity ? 'full' : 'open';
        }
        if (req.body.name)
            shelter.name = String(req.body.name).trim();
        if (req.body.contactPhone !== undefined)
            shelter.contactPhone = String(req.body.contactPhone).trim();
        if (req.body.managerName !== undefined)
            shelter.managerName = String(req.body.managerName).trim();
        await shelter.save();
        res.status(200).json({
            success: true,
            message: 'Shelter updated successfully',
            data: shelter,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};
exports.updateShelter = updateShelter;
