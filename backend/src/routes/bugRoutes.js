import { Router } from 'express';
import { bugs } from '../controllers/bugController.js';
import { validate } from '../middleware/validate.js';
import { createBugSchema, updateBugSchema } from '../validators/issueSchemas.js';

const router = Router();

router.route('/').get(bugs.list).post(validate(createBugSchema), bugs.create);
router.route('/:id').get(bugs.get).put(validate(updateBugSchema), bugs.update).delete(bugs.remove);

export default router;
