import { Router } from 'express';
import { getSupplies, createSupply, updateSupply } from '../controllers/supplyController';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.route('/')
  .get(getSupplies)
  .post(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR', 'ORGANIZATION'), createSupply);

router.route('/:id')
  .patch(verifyToken, authorizeRoles('ADMIN', 'COORDINATOR', 'ORGANIZATION'), updateSupply);

export default router;
