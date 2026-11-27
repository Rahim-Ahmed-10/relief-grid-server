import { Request, Response } from 'express';
import EmergencyRequest, { RequestStatus, RequestUrgency } from '../models/EmergencyRequest';

/**
 * @route   GET /api/requests
 * @desc    Get emergency requests with filtering
 * @access  Public
 */
export const getEmergencyRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const { urgency, status, district, limit = '100', page = '1' } = req.query;

    const query: Record<string, any> = {};

    if (urgency && typeof urgency === 'string') {
      query.urgency = urgency.toLowerCase() as RequestUrgency;
    }

    if (status && typeof status === 'string') {
      query.status = status.toLowerCase() as RequestStatus;
    }

    if (district && typeof district === 'string') {
      query.district = { $regex: new RegExp(`^${district}$`, 'i') };
    }

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, Math.min(200, parseInt(limit as string, 10) || 100));
    const skip = (pageNum - 1) * limitNum;

    const [total, requests] = await Promise.all([
      EmergencyRequest.countDocuments(query),
      EmergencyRequest.find(query)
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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   POST /api/requests
 * @desc    Submit a new SOS Emergency Request
 * @access  Public
 */
export const createEmergencyRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      requesterName,
      requesterPhone,
      district,
      location,
      category,
      details,
      urgency,
      affectedPeopleCount,
    } = req.body;

    if (!requesterName || !requesterPhone || !district || !location || !details) {
      res.status(400).json({
        success: false,
        message: 'Please provide requesterName, requesterPhone, district, location, and details.',
      });
      return;
    }

    const request = await EmergencyRequest.create({
      requesterName: requesterName.trim(),
      requesterPhone: requesterPhone.trim(),
      district: district.trim(),
      location: location.trim(),
      category: category ? category.trim() : 'General Relief',
      details: details.trim(),
      urgency: urgency ? (urgency.toLowerCase() as RequestUrgency) : 'moderate',
      status: 'pending',
      affectedPeopleCount: Number(affectedPeopleCount) || 1,
    });

    res.status(201).json({
      success: true,
      message: 'Emergency SOS request registered successfully',
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};

/**
 * @route   PATCH /api/requests/:id
 * @desc    Update request status or triage urgency
 * @access  Protected
 */
export const updateEmergencyRequest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updated = await EmergencyRequest.findByIdAndUpdate(id, req.body, {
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
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
