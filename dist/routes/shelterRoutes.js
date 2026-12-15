"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shelterController_1 = require("../controllers/shelterController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.route('/')
    .get(shelterController_1.getShelters)
    .post(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR', 'SHELTER_MANAGER'), shelterController_1.createShelter);
router.route('/:id')
    .patch(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN', 'COORDINATOR', 'SHELTER_MANAGER'), shelterController_1.updateShelter);
exports.default = router;
