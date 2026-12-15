import { Router } from 'express';
import { getShelters, createShelter, updateShelter } from '../controllers/shelterController';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.route('/')
  .get(getShelters)
  .post(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR', 'SHELTER_MANAGER'), createShelter);

router.route('/:id')
  .patch(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR', 'SHELTER_MANAGER'), updateShelter);

export default router;
