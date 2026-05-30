import Attachment, { IAttachmentDocument } from './schema';
import { CreateAttachmentDto } from './types';

class AttachmentRepository {
  async create(data: CreateAttachmentDto & { createdBy: string }): Promise<IAttachmentDocument> {
    const attachment = new Attachment(data);
    return attachment.save();
  }

  async findById(id: string): Promise<IAttachmentDocument | null> {
    return Attachment.findById(id).exec();
  }

  async findByResource(resourceType: string, resourceId: string): Promise<IAttachmentDocument[]> {
    return Attachment.find({ resourceType, resourceId, isDeleted: false })
      .sort({ createdAt: -1 })
      .exec();
  }

  async delete(id: string): Promise<IAttachmentDocument | null> {
    return Attachment.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date() } },
      { new: true }
    ).exec();
  }

  async deleteByResource(resourceType: string, resourceId: string): Promise<number> {
    const result = await Attachment.updateMany(
      { resourceType, resourceId, isDeleted: false },
      { $set: { isDeleted: true, deletedAt: new Date() } }
    ).exec();
    return result.modifiedCount;
  }

  async getTotalSizeByUser(userId: string): Promise<number> {
    const result = await Attachment.aggregate([
      { $match: { createdBy: userId, isDeleted: false } },
      { $group: { _id: null, totalSize: { $sum: '$size' } } },
    ]).exec();
    return result[0]?.totalSize || 0;
  }
}

export default new AttachmentRepository();
