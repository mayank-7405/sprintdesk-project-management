import { Router } from 'express';
import { addComment, listComments, tasks } from '../controllers/taskController.js';
import { validate } from '../middleware/validate.js';
import { commentSchema, createTaskSchema, updateTaskSchema } from '../validators/issueSchemas.js';

const router = Router();

router.route('/').get(tasks.list).post(validate(createTaskSchema), tasks.create);
router.route('/:id').get(tasks.get).put(validate(updateTaskSchema), tasks.update).delete(tasks.remove);
router.route('/:id/comments').get(listComments).post(validate(commentSchema), addComment);

export default router;
