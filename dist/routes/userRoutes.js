"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.verifyToken, (0, authMiddleware_1.authorizeRoles)('ADMIN'));
router.route('/')
    .get(userController_1.getUsers);
router.route('/:id')
    .patch(userController_1.updateUser)
    .delete(userController_1.deleteUser);
exports.default = router;
