import { Router } from 'express';
import {
  getIncidents,
  createIncident,
  updateIncident,
  getIncidentById,
} from '../controllers/incidentController';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.route('/')
  .get(getIncidents)
  .post(createIncident);

router.route('/:id')
  .get(getIncidentById)
  .patch(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR'), updateIncident);

export default router;
