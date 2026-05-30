export interface INote {
  _id: string;
  title: string;
  content: string;
  category?: string;
  tags: string[];
  isPinned: boolean;
  color?: string;
  userId: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}

export interface IVersion {
  noteId: string;
  content: string;
  title: string;
  version: number;
  createdBy: string;
  createdAt: Date;
}

export interface CreateNoteDto {
  title: string;
  content: string;
  category?: string;
  tags?: string[];
  color?: string;
}

export interface UpdateNoteDto {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  isPinned?: boolean;
  color?: string;
}
