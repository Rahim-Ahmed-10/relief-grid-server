"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = __importDefault(require("./config/db"));
const errorHandler_1 = __importDefault(require("./middleware/errorHandler"));
// Route handlers
const incidentRoutes_1 = __importDefault(require("./routes/incidentRoutes"));
const statsRoutes_1 = __importDefault(require("./routes/statsRoutes"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const supplyRoutes_1 = __importDefault(require("./routes/supplyRoutes"));
const requestRoutes_1 = __importDefault(require("./routes/requestRoutes"));
const shelterRoutes_1 = __importDefault(require("./routes/shelterRoutes"));
const allocationRoutes_1 = __importDefault(require("./routes/allocationRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const seedRoutes_1 = __importDefault(require("./routes/seedRoutes"));
// Load environment variables
dotenv_1.default.config();
// Initialize Express Application
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Connect to MongoDB
(0, db_1.default)();
// Global Middlewares
app.use((0, cors_1.default)({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Health Check / Root Telemetry Route
app.get('/', (_req, res) => {
    res.status(200).json({
        status: 'online',
        service: 'ReliefGrid BD - Production Disaster Response Telemetry API',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
        endpoints: {
            health: 'GET /',
            incidents: {
                list: 'GET /api/incidents',
                create: 'POST /api/incidents',
                update: 'PATCH /api/incidents/:id',
            },
            stats: 'GET /api/stats',
            auth: {
                login: 'POST /api/auth/login',
                register: 'POST /api/auth/register',
                profile: 'GET /api/auth/me',
            },
            supplies: {
                list: 'GET /api/supplies',
                create: 'POST /api/supplies',
            },
            requests: {
                list: 'GET /api/requests',
                create: 'POST /api/requests',
            },
            shelters: {
                list: 'GET /api/shelters',
                create: 'POST /api/shelters (ADMIN, COORDINATOR, SHELTER_MANAGER)',
                update: 'PATCH /api/shelters/:id (ADMIN, COORDINATOR, SHELTER_MANAGER)',
            },
            allocations: {
                list: 'GET /api/allocations (ADMIN, COORDINATOR, ORGANIZATION)',
                create: 'POST /api/allocations (ADMIN, COORDINATOR, ORGANIZATION)',
            },
            users: {
                list: 'GET /api/users (ADMIN)',
                update: 'PATCH /api/users/:id (ADMIN)',
            },
            seed: 'POST /api/seed',
        },
    });
});
// API Routes
app.use('/api/incidents', incidentRoutes_1.default);
app.use('/api/stats', statsRoutes_1.default);
app.use('/api/auth', authRoutes_1.default);
app.use('/api/supplies', supplyRoutes_1.default);
app.use('/api/requests', requestRoutes_1.default);
app.use('/api/relief-requests', requestRoutes_1.default);
app.use('/api/shelters', shelterRoutes_1.default);
app.use('/api/allocations', allocationRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
app.use('/api/seed', seedRoutes_1.default);
// Catch-all 404 handler for undefined API routes (Express v5 compatible)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint '${req.originalUrl}' does not exist on ReliefGrid BD server.`,
    });
});
// Global Error Handler Middleware
app.use(errorHandler_1.default);
// Start Server
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`=======================================================`);
        console.log(`[ReliefGrid BD API] Server running on port ${PORT}`);
        console.log(`[ReliefGrid BD API] Health Check: http://localhost:${PORT}/`);
        console.log(`[ReliefGrid BD API] Telemetry Stats: http://localhost:${PORT}/api/stats`);
        console.log(`=======================================================`);
    });
}
exports.default = app;
