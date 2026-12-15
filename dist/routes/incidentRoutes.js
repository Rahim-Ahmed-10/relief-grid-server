"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const incidentController_1 = require("../controllers/incidentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.route('/')
    .get(incidentController_1.getIncidents)
    .post(incidentController_1.createIncident);
router.route('/:id')
    .get(incidentController_1.getIncidentById)
    .patch(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR'), incidentController_1.updateIncident);
exports.default = router;
