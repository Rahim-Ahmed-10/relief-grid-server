import { Router } from 'express';
import {
  getEmergencyRequests,
  createEmergencyRequest,
  updateEmergencyRequest,
} from '../controllers/requestController';

const router = Router();

router.route('/')
  .get(getEmergencyRequests)
  .post(createEmergencyRequest);

router.route('/:id')
  .patch(updateEmergencyRequest);

export default router;
