import { Router } from 'express';
import * as projects from '../controllers/projectController.js';
import { validate } from '../middleware/validate.js';
import { addMemberSchema, createProjectSchema, updateProjectSchema } from '../validators/projectSchemas.js';

const router = Router();

router.route('/').get(projects.listProjects).post(validate(createProjectSchema), projects.createProject);
router
  .route('/:id')
  .get(projects.getProject)
  .put(validate(updateProjectSchema), projects.updateProject)
  .delete(projects.deleteProject);
router.post('/:id/members', validate(addMemberSchema), projects.addMember);
router.delete('/:id/members/:userId', projects.removeMember);
router.get('/:id/activity', projects.getProjectActivity);

export default router;
