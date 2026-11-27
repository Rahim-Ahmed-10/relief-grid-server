import { Request, Response } from 'express';
import Incident from '../models/Incident';
import EmergencyRequest from '../models/EmergencyRequest';
import Supply from '../models/Supply';
import User from '../models/User';
import {
  SEED_USERS,
  SEED_INCIDENTS,
  SEED_REQUESTS,
  SEED_SUPPLIES,
} from '../utils/seedData';

/**
 * @route   POST /api/seed
 * @desc    Populate database with initial realistic Bangladesh disaster response data
 *          (31 active incidents, 15 critical emergency requests, 16 relief stockpiles, default users)
 * @access  Public (or Protected in Production)
 */
export const seedDatabase = async (_req: Request, res: Response): Promise<void> => {
  try {
    console.log('[Seed] Starting database purge and population...');

    // 1. Clear existing collections
    await Promise.all([
      Incident.deleteMany({}),
      EmergencyRequest.deleteMany({}),
      Supply.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 2. Insert Users (creating through User.create to ensure password pre-save hook hashes password)
    const users = await Promise.all(
      SEED_USERS.map((userData) => User.create(userData))
    );

    // 3. Insert Incidents (55 incidents: exactly 31 active, 24 resolved)
    const incidents = await Incident.insertMany(SEED_INCIDENTS);

    // 4. Insert Emergency Requests (125 requests: exactly 15 critical)
    const requests = await EmergencyRequest.insertMany(SEED_REQUESTS);

    // 5. Insert Supplies (16 warehouse stockpiles)
    const supplies = await Supply.insertMany(SEED_SUPPLIES);

    // Verify canonical counts
    const activeIncidentsCount = incidents.filter((i) => i.status === 'active').length;
    const criticalRequestsCount = requests.filter(
      (r) => r.urgency === 'critical' && r.status !== 'fulfilled' && r.status !== 'cancelled'
    ).length;

    console.log(`[Seed] Seeded successfully: ${incidents.length} incidents (${activeIncidentsCount} active), ${requests.length} requests (${criticalRequestsCount} critical).`);

    res.status(200).json({
      success: true,
      message: 'Database seeded with canonical Bangladesh disaster response dataset.',
      counts: {
        totalIncidents: incidents.length,
        activeIncidents: activeIncidentsCount,
        resolvedIncidents: incidents.length - activeIncidentsCount,
        totalRequests: requests.length,
        criticalRequests: criticalRequestsCount,
        totalSupplies: supplies.length,
        users: users.length,
      },
      defaultCredentials: {
        coordinator: {
          email: 'coordinator@reliefgrid.bd',
          password: 'Coordinator@123',
        },
        admin: {
          email: 'admin@reliefgrid.bd',
          password: 'Admin@123',
        },
      },
    });
  } catch (error) {
    console.error('[Seed Error] Failed to seed database:', error);
    res.status(500).json({
      success: false,
      message: `Failed to seed database: ${(error as Error).message}`,
    });
  }
};
