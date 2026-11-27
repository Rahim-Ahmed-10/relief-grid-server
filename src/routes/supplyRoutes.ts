import { Router } from 'express';
import { getSupplies, createSupply, updateSupply } from '../controllers/supplyController';

const router = Router();

router.route('/')
  .get(getSupplies)
  .post(createSupply);

router.route('/:id')
  .patch(updateSupply);

export default router;
