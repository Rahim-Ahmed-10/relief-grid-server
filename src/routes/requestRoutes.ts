import { Router } from 'express';
import {
  getEmergencyRequests,
  createEmergencyRequest,
  updateEmergencyRequest,
} from '../controllers/requestController';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.route('/')
  .get(getEmergencyRequests)
  .post(createEmergencyRequest);

router.route('/:id')
  .patch(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR'), updateEmergencyRequest);

export default router;
