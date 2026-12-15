"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const requestController_1 = require("../controllers/requestController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.route('/')
    .get(requestController_1.getEmergencyRequests)
    .post(requestController_1.createEmergencyRequest);
router.route('/:id')
    .patch(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR'), requestController_1.updateEmergencyRequest);
exports.default = router;
