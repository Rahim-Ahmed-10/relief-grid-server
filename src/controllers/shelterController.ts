import { Request, Response } from 'express';
import Shelter from '../models/Shelter';

/**
 * @route   GET /api/shelters
 * @desc    List emergency shelters with optional district/status filter
 * @access  Public
 */
export const getShelters = async (req: Request, res: Response): Promise<void> => {
  try {
    const { district, status } = req.query;
    const query: Record<string, any> = {};

    if (district && typeof district === 'string') {
      query.district = { $regex: new RegExp(`^${district}$`, 'i') };
    }
    if (status && typeof status === 'string') {
      query.status = status.toLowerCase();
    }

    const shelters = await Shelter.find(query).sort({ district: 1, name: 1 });
    res.status(200).json({
      success: true,
      count: shelters.length,
      data: shelters,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   POST /api/shelters
 * @desc    Register a new emergency shelter
 * @access  Protected (ADMIN, COORDINATOR, SHELTER_MANAGER)
 */
export const createShelter = async (req: Request, res: Response): Promise<void> => {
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

    const shelter = await Shelter.create({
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
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   PATCH /api/shelters/:id
 * @desc    Update shelter occupancy or operational status
 * @access  Protected (ADMIN, COORDINATOR, SHELTER_MANAGER)
 */
export const updateShelter = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const shelter = await Shelter.findById(id);

    if (!shelter) {
      res.status(404).json({
        success: false,
        message: `Shelter with ID '${id}' not found.`,
      });
      return;
    }

    const nextCapacity = req.body.capacity !== undefined ? Number(req.body.capacity) : shelter.capacity;
    const nextOccupancy =
      req.body.currentOccupancy !== undefined ? Number(req.body.currentOccupancy) : shelter.currentOccupancy;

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
    } else if (shelter.status !== 'closed') {
      shelter.status = nextOccupancy >= nextCapacity ? 'full' : 'open';
    }
    if (req.body.name) shelter.name = String(req.body.name).trim();
    if (req.body.contactPhone !== undefined) shelter.contactPhone = String(req.body.contactPhone).trim();
    if (req.body.managerName !== undefined) shelter.managerName = String(req.body.managerName).trim();

    await shelter.save();

    res.status(200).json({
      success: true,
      message: 'Shelter updated successfully',
      data: shelter,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
