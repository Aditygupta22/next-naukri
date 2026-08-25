import { Router } from 'express';
import * as masterDataController from '../controllers/masterDataController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import ApiError from '../utils/ApiError.js';
import { ENTITY_KEYS } from '../services/masterDataService.js';

const router = Router();

const validateEntity = (req, res, next) => {
  if (!ENTITY_KEYS.includes(req.params.entity)) {
    return next(new ApiError(404, 'Unknown master data entity'));
  }
  next();
};

router.use('/:entity', validateEntity);

router.get('/:entity/search', authenticate, masterDataController.search);
router.get('/:entity', authenticate, authorize('admin'), masterDataController.list);
router.post('/:entity', authenticate, authorize('admin'), masterDataController.create);
router.put('/:entity/:id', authenticate, authorize('admin'), masterDataController.update);
router.delete('/:entity/:id', authenticate, authorize('admin'), masterDataController.remove);

export default router;
