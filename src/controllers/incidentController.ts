import { Request, Response } from 'express';
import Incident, { IncidentSeverity, IncidentStatus } from '../models/Incident';

/**
 * @route   GET /api/incidents
 * @desc    Get all disaster incidents with optional filtering & search
 * @access  Public
 */
export const getIncidents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, severity, district, search, limit = '50', page = '1' } = req.query;

    const query: Record<string, any> = {};

    // Filter by status (active | resolved)
    if (status && typeof status === 'string') {
      query.status = status.toLowerCase() as IncidentStatus;
    }

    // Filter by severity (critical | high | moderate)
    if (severity && typeof severity === 'string') {
      query.severity = severity.toLowerCase() as IncidentSeverity;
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

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit as string, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [total, incidents] = await Promise.all([
      Incident.countDocuments(query),
      Incident.find(query)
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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   POST /api/incidents
 * @desc    Report a new disaster incident
 * @access  Public (or Protected by Coordinator)
 */
export const createIncident = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, district, location, severity, status, affectedPeople, reportedAt } = req.body;

    if (!title || !description || !district) {
      res.status(400).json({
        success: false,
        message: 'Please provide title, description, and district.',
      });
      return;
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      district: district.trim(),
      location: location ? location.trim() : district.trim(),
      severity: severity ? (severity.toLowerCase() as IncidentSeverity) : 'moderate',
      status: status ? (status.toLowerCase() as IncidentStatus) : 'active',
      affectedPeople: typeof affectedPeople === 'number' ? affectedPeople : 0,
      reportedAt: reportedAt ? new Date(reportedAt) : new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Incident reported successfully',
      data: incident,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   PATCH /api/incidents/:id
 * @desc    Update incident details or resolve status
 * @access  Protected
 */
export const updateIncident = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    // Normalize severity if provided
    if (updates.severity && typeof updates.severity === 'string') {
      updates.severity = updates.severity.toLowerCase() as IncidentSeverity;
    }

    // Normalize status if provided
    if (updates.status && typeof updates.status === 'string') {
      updates.status = updates.status.toLowerCase() as IncidentStatus;
    }

    const updatedIncident = await Incident.findByIdAndUpdate(id, updates, {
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
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   GET /api/incidents/:id
 * @desc    Get single incident details
 * @access  Public
 */
export const getIncidentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const incident = await Incident.findById(id);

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
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
