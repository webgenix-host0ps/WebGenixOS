import NoteRepository from './repository';
import { CreateNoteDto, UpdateNoteDto, INote } from './types';
import { NotFoundError, ForbiddenError } from '@utils/errors';

class NoteService {
  private sanitizeNote(note: Record<string, unknown>): INote {
    return {
      _id: note._id as string,
      title: note.title as string,
      content: note.content as string,
      category: note.category as string | undefined,
      tags: note.tags as string[],
      isPinned: note.isPinned as boolean,
      color: note.color as string | undefined,
      userId: (note.userId as string) || '',
      version: note.version as number,
      createdAt: note.createdAt as Date,
      updatedAt: note.updatedAt as Date,
      isDeleted: note.isDeleted as boolean,
    };
  }

  async createNote(data: CreateNoteDto, userId: string): Promise<INote> {
    const note = await NoteRepository.create({ ...data, userId });
    return this.sanitizeNote(note.toObject());
  }

  async getNoteById(id: string, userId: string): Promise<INote> {
    const note = await NoteRepository.findById(id);
    if (!note) throw new NotFoundError('Note not found');

    if (note.userId.toString() !== userId) {
      throw new ForbiddenError('You can only access your own notes');
    }

    return this.sanitizeNote(note.toObject());
  }

  async updateNote(id: string, data: UpdateNoteDto, userId: string): Promise<INote> {
    const note = await NoteRepository.findById(id);
    if (!note) throw new NotFoundError('Note not found');

    if (note.userId.toString() !== userId) {
      throw new ForbiddenError('You can only update your own notes');
    }

    await NoteRepository.saveVersion(
      id,
      note.title,
      note.content,
      note.version,
      userId
    );

    const updated = await NoteRepository.update(id, {
      ...data,
      updatedBy: userId,
      $inc: { version: 1 },
    } as any);

    if (!updated) throw new NotFoundError('Note not found after update');
    return this.sanitizeNote(updated.toObject());
  }

  async deleteNote(id: string, userId: string): Promise<void> {
    const note = await NoteRepository.findById(id);
    if (!note) throw new NotFoundError('Note not found');

    if (note.userId.toString() !== userId) {
      throw new ForbiddenError('You can only delete your own notes');
    }

    await NoteRepository.softDelete(id, userId);
  }

  async listNotes(
    userId: string,
    category?: string,
    tag?: string,
    search?: string,
    skip: number = 0,
    limit: number = 20
  ): Promise<{ notes: INote[]; total: number }> {
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (search) {
      filter.$text = { $search: search };
    }

    const { notes, total } = await NoteRepository.findAll(userId, filter, skip, limit);
    return {
      notes: notes.map((n) => this.sanitizeNote(n.toObject())),
      total,
    };
  }

  async getNoteVersions(noteId: string, userId: string) {
    const note = await NoteRepository.findById(noteId);
    if (!note) throw new NotFoundError('Note not found');
    if (note.userId.toString() !== userId) throw new ForbiddenError('Access denied');

    return NoteRepository.getVersions(noteId);
  }

  async getNoteVersion(noteId: string, version: number, userId: string) {
    const note = await NoteRepository.findById(noteId);
    if (!note) throw new NotFoundError('Note not found');
    if (note.userId.toString() !== userId) throw new ForbiddenError('Access denied');

    const versionData = await NoteRepository.getVersion(noteId, version);
    if (!versionData) throw new NotFoundError('Version not found');

    return versionData;
  }
}

export default new NoteService();
