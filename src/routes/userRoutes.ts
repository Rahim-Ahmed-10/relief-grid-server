import { Router } from 'express';
import { getUsers, updateUser, deleteUser } from '../controllers/userController';
import { verifyToken, authorizeRoles } from '../middleware/authMiddleware';

const router = Router();

router.use(verifyToken, authorizeRoles('ADMIN'));

router.route('/')
  .get(getUsers);

router.route('/:id')
  .patch(updateUser)
  .delete(deleteUser);

export default router;
