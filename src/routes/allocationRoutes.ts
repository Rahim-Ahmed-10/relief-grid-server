import { Router } from 'express';
import {
  getAllocations,
  createAllocation,
  updateAllocation,
} from '../controllers/allocationController';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR', 'ORGANIZATION'));

router.route('/')
  .get(getAllocations)
  .post(createAllocation);

router.route('/:id')
  .patch(updateAllocation);

export default router;
