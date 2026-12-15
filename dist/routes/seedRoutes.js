"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const seedController_1 = require("../controllers/seedController");
const router = (0, express_1.Router)();
router.post('/', seedController_1.seedDatabase);
exports.default = router;
