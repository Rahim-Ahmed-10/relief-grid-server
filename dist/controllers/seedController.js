"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = void 0;
const Incident_1 = __importDefault(require("../models/Incident"));
const EmergencyRequest_1 = __importDefault(require("../models/EmergencyRequest"));
const Supply_1 = __importDefault(require("../models/Supply"));
const Shelter_1 = __importDefault(require("../models/Shelter"));
const Allocation_1 = __importDefault(require("../models/Allocation"));
const User_1 = __importDefault(require("../models/User"));
const seedData_1 = require("../utils/seedData");
/**
 * @route   POST /api/seed
 * @desc    Populate database with initial realistic Bangladesh disaster response data
 *          (5 role-based demo users with hashed passwords, 31 active incidents, 15 critical requests, 16 supplies, shelters)
 * @access  Public (for testing/setup)
 */
const seedDatabase = async (_req, res) => {
    try {
        console.log('[Seed] Starting database purge and population...');
        // 1. Clear existing collections
        await Promise.all([
            Incident_1.default.deleteMany({}),
            EmergencyRequest_1.default.deleteMany({}),
            Supply_1.default.deleteMany({}),
            Shelter_1.default.deleteMany({}),
            Allocation_1.default.deleteMany({}),
            User_1.default.deleteMany({}),
        ]);
        // 2. Insert 5 Demo Users (User.create triggers bcryptjs password pre-save hook)
        const users = await Promise.all(seedData_1.SEED_USERS.map((userData) => User_1.default.create(userData)));
        // 3. Insert Incidents (55 incidents: 31 active, 24 resolved)
        const incidents = await Incident_1.default.insertMany(seedData_1.SEED_INCIDENTS);
        // 4. Insert Emergency Requests (125 requests: 15 critical)
        const requests = await EmergencyRequest_1.default.insertMany(seedData_1.SEED_REQUESTS);
        // 5. Insert Supplies & Shelters
        const [supplies, shelters] = await Promise.all([
            Supply_1.default.insertMany(seedData_1.SEED_SUPPLIES),
            Shelter_1.default.insertMany(seedData_1.SEED_SHELTERS),
        ]);
        const activeIncidentsCount = incidents.filter((i) => i.status === 'active').length;
        const criticalRequestsCount = requests.filter((r) => r.urgency === 'critical' && r.status !== 'fulfilled' && r.status !== 'cancelled').length;
        console.log(`[Seed] Seeded: ${users.length} users, ${incidents.length} incidents (${activeIncidentsCount} active), ${requests.length} requests (${criticalRequestsCount} critical), ${shelters.length} shelters.`);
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
    }
    catch (error) {
        console.error('[Seed Error] Failed to seed database:', error);
        res.status(500).json({
            success: false,
            message: `Failed to seed database: ${error.message}`,
        });
    }
};
exports.seedDatabase = seedDatabase;
