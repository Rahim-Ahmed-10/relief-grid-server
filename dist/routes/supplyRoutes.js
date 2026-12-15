"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const supplyController_1 = require("../controllers/supplyController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.route('/')
    .get(supplyController_1.getSupplies)
    .post(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR', 'ORGANIZATION'), supplyController_1.createSupply);
router.route('/:id')
    .patch(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR', 'ORGANIZATION'), supplyController_1.updateSupply);
exports.default = router;
