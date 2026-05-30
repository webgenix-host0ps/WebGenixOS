import { Note, NoteVersion, INoteDocument } from './schema';
import { CreateNoteDto, UpdateNoteDto } from './types';
import { FilterQuery } from 'mongoose';

class NoteRepository {
  async create(data: CreateNoteDto & { userId: string }): Promise<INoteDocument> {
    const note = new Note(data);
    return note.save();
  }

  async findById(id: string): Promise<INoteDocument | null> {
    return Note.findById(id).exec();
  }

  async update(id: string, data: UpdateNoteDto & { updatedBy?: string; $inc?: Record<string, number> }): Promise<INoteDocument | null> {
    return Note.findByIdAndUpdate(
      id,
      { $set: { ...data, updatedBy: data.updatedBy } },
      { new: true, runValidators: true }
    ).exec();
  }

  async softDelete(id: string, deletedBy: string): Promise<INoteDocument | null> {
    return Note.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date(), deletedBy } },
      { new: true }
    ).exec();
  }

  async findAll(
    userId: string,
    filter: Record<string, unknown> = {},
    skip: number = 0,
    limit: number = 20,
    sort: Record<string, 1 | -1> = { updatedAt: -1 }
  ): Promise<{ notes: INoteDocument[]; total: number }> {
    const query: FilterQuery<INoteDocument> = { userId, isDeleted: false, ...filter };
    const [notes, total] = await Promise.all([
      Note.find(query).sort({ isPinned: -1, ...sort }).skip(skip).limit(limit).exec(),
      Note.countDocuments(query).exec(),
    ]);
    return { notes, total };
  }

  async saveVersion(noteId: string, title: string, content: string, version: number, userId: string): Promise<void> {
    await NoteVersion.create({ noteId, title, content, version, createdBy: userId });
  }

  async getVersions(noteId: string): Promise<{ version: number; title: string; createdAt: Date }[]> {
    return NoteVersion.find({ noteId })
      .select('version title createdAt')
      .sort({ version: -1 })
      .limit(50)
      .exec();
  }

  async getVersion(noteId: string, version: number): Promise<typeof NoteVersion.prototype | null> {
    return NoteVersion.findOne({ noteId, version }).exec();
  }
}

export default new NoteRepository();
