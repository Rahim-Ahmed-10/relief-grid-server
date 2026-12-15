"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const allocationController_1 = require("../controllers/allocationController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR', 'ORGANIZATION'));
router.route('/')
    .get(allocationController_1.getAllocations)
    .post(allocationController_1.createAllocation);
router.route('/:id')
    .patch(allocationController_1.updateAllocation);
exports.default = router;
