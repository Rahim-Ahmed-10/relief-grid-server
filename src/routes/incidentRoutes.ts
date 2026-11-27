import { Router } from 'express';
import {
  getIncidents,
  createIncident,
  updateIncident,
  getIncidentById,
} from '../controllers/incidentController';

const router = Router();

router.route('/')
  .get(getIncidents)
  .post(createIncident);

router.route('/:id')
  .get(getIncidentById)
  .patch(updateIncident);

export default router;
