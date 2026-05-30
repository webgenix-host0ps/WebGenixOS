import { Router } from 'express';
import { authenticate } from '@middleware/auth';
import { validate } from '@middleware/validate';
import {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  getNoteVersions,
  getNoteVersion,
} from './controller';
import { createNoteSchema, updateNoteSchema, noteQuerySchema } from './validator';

const router = Router();

router.get('/', authenticate, validate(noteQuerySchema, 'query'), getNotes);
router.get('/:id', authenticate, getNoteById);
router.get('/:id/versions', authenticate, getNoteVersions);
router.get('/:id/versions/:versionId', authenticate, getNoteVersion);
router.post('/', authenticate, validate(createNoteSchema), createNote);
router.put('/:id', authenticate, validate(updateNoteSchema), updateNote);
router.delete('/:id', authenticate, deleteNote);

export default router;
