import { Request, Response } from 'express';
import Incident from '../models/Incident';
import EmergencyRequest from '../models/EmergencyRequest';
import Supply from '../models/Supply';
import Shelter from '../models/Shelter';
import Allocation from '../models/Allocation';
import User from '../models/User';
import {
  SEED_USERS,
  SEED_INCIDENTS,
  SEED_REQUESTS,
  SEED_SUPPLIES,
  SEED_SHELTERS,
} from '../utils/seedData';

/**
 * @route   POST /api/seed
 * @desc    Populate database with initial realistic Bangladesh disaster response data
 *          (5 role-based demo users with hashed passwords, 31 active incidents, 15 critical requests, 16 supplies, shelters)
 * @access  Public (for testing/setup)
 */
export const seedDatabase = async (_req: Request, res: Response): Promise<void> => {
  try {
    console.log('[Seed] Starting database purge and population...');

    // 1. Clear existing collections
    await Promise.all([
      Incident.deleteMany({}),
      EmergencyRequest.deleteMany({}),
      Supply.deleteMany({}),
      Shelter.deleteMany({}),
      Allocation.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 2. Insert 5 Demo Users (User.create triggers bcryptjs password pre-save hook)
    const users = await Promise.all(
      SEED_USERS.map((userData) => User.create(userData))
    );

    // 3. Insert Incidents (55 incidents: 31 active, 24 resolved)
    const incidents = await Incident.insertMany(SEED_INCIDENTS);

    // 4. Insert Emergency Requests (125 requests: 15 critical)
    const requests = await EmergencyRequest.insertMany(SEED_REQUESTS);

    // 5. Insert Supplies & Shelters
    const [supplies, shelters] = await Promise.all([
      Supply.insertMany(SEED_SUPPLIES),
      Shelter.insertMany(SEED_SHELTERS),
    ]);

    const activeIncidentsCount = incidents.filter((i) => i.status === 'active').length;
    const criticalRequestsCount = requests.filter(
      (r) => r.urgency === 'critical' && r.status !== 'fulfilled' && r.status !== 'cancelled'
    ).length;

    console.log(
      `[Seed] Seeded: ${users.length} users, ${incidents.length} incidents (${activeIncidentsCount} active), ${requests.length} requests (${criticalRequestsCount} critical), ${shelters.length} shelters.`
    );

    res.status(200).json({
      success: true,
      message: 'Database seeded with 5 RBAC demo users and canonical Bangladesh disaster response dataset.',
      counts: {
        users: users.length,
        totalIncidents: incidents.length,
        activeIncidents: activeIncidentsCount,
        resolvedIncidents: incidents.length - activeIncidentsCount,
        totalRequests: requests.length,
        criticalRequests: criticalRequestsCount,
        totalSupplies: supplies.length,
        totalShelters: shelters.length,
      },
      defaultCredentials: {
        ADMIN: {
          email: 'admin@reliefgrid.bd',
          password: 'Admin@123',
        },
        COORDINATOR: {
          email: 'coordinator@reliefgrid.bd',
          password: 'Coordinator@123',
        },
        ORGANIZATION: {
          email: 'organization@reliefgrid.bd',
          password: 'Organization@123',
        },
        SHELTER_MANAGER: {
          email: 'shelter@reliefgrid.bd',
          password: 'Shelter@123',
        },
        VOLUNTEER: {
          email: 'volunteer@reliefgrid.bd',
          password: 'Volunteer@123',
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
