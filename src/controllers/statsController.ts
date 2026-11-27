import { Request, Response } from 'express';
import Incident from '../models/Incident';
import EmergencyRequest from '../models/EmergencyRequest';
import Supply from '../models/Supply';

/**
 * @route   GET /api/stats
 * @desc    Get live operational disaster telemetry stats
 *          Returns activeIncidents, criticalRequests, totalIncidents, peopleAffected, supplyStockpile
 * @access  Public
 */
export const getStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      activeIncidents,
      totalIncidents,
      criticalRequests,
      totalRequests,
      affectedResult,
      supplyResult,
      criticalIncidents,
      resolvedIncidents,
    ] = await Promise.all([
      // 1. Active incidents count
      Incident.countDocuments({ status: 'active' }),

      // 2. Total incidents count
      Incident.countDocuments(),

      // 3. Critical requests count (urgency is critical and not fulfilled/cancelled)
      EmergencyRequest.countDocuments({
        urgency: 'critical',
        status: { $in: ['pending', 'in-progress'] },
      }),

      // Total requests
      EmergencyRequest.countDocuments(),

      // 4. People affected total sum across incidents
      Incident.aggregate([
        {
          $group: {
            _id: null,
            totalPeople: { $sum: '$affectedPeople' },
          },
        },
      ]),

      // 5. Supply stockpile total quantity sum
      Supply.aggregate([
        {
          $group: {
            _id: null,
            totalStockpile: { $sum: '$quantity' },
            itemCount: { $sum: 1 },
          },
        },
      ]),

      // Extra telemetry: critical severity active incidents
      Incident.countDocuments({ severity: 'critical', status: 'active' }),

      // Extra telemetry: resolved incidents
      Incident.countDocuments({ status: 'resolved' }),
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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
