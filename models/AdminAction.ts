import mongoose, { Schema, type InferSchemaType } from "mongoose";

const AdminActionSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    actionType: { type: String, required: true, trim: true },
    targetType: { type: String, required: true, trim: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AdminActionSchema.index({ adminId: 1, createdAt: -1 });
AdminActionSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

export type AdminActionDocument = InferSchemaType<typeof AdminActionSchema>;

export default (mongoose.models.AdminAction as mongoose.Model<AdminActionDocument>) ||
  mongoose.model<AdminActionDocument>("AdminAction", AdminActionSchema);
