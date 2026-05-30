import { Response } from 'express';
import NoteService from './service';
import { asyncHandler } from '@utils/asyncHandler';
import { sendSuccess, sendCreated, sendPaginated } from '@utils/response';
import { parsePaginationParams } from '@utils/pagination';
import { AuthRequest } from '@middleware/auth';

export const getNotes = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = parsePaginationParams(req.query);
  const skip = (page - 1) * limit;
  const category = req.query.category as string | undefined;
  const tag = req.query.tag as string | undefined;
  const search = req.query.search as string | undefined;

  const result = await NoteService.listNotes(req.user!.id, category, tag, search, skip, limit);
  sendPaginated(res, result.notes, result.total, page, limit);
});

export const getNoteById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const note = await NoteService.getNoteById(req.params.id, req.user!.id);
  sendSuccess(res, note);
});

export const createNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const note = await NoteService.createNote(req.body, req.user!.id);
  sendCreated(res, note, 'Note created successfully');
});

export const updateNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const note = await NoteService.updateNote(req.params.id, req.body, req.user!.id);
  sendSuccess(res, note, 'Note updated successfully');
});

export const deleteNote = asyncHandler(async (req: AuthRequest, res: Response) => {
  await NoteService.deleteNote(req.params.id, req.user!.id);
  sendSuccess(res, null, 'Note deleted successfully');
});

export const getNoteVersions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const versions = await NoteService.getNoteVersions(req.params.id, req.user!.id);
  sendSuccess(res, versions);
});

export const getNoteVersion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const version = await NoteService.getNoteVersion(
    req.params.id,
    parseInt(req.params.versionId, 10),
    req.user!.id
  );
  sendSuccess(res, version);
});
