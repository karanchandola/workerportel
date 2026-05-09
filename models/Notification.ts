import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { NOTIFICATION_TYPES } from "./constants";

const NotificationSchema = new Schema(
  {
    accountId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    type: { type: String, enum: NOTIFICATION_TYPES, default: "system", index: true },
    referenceId: { type: Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ accountId: 1, isRead: 1, createdAt: -1 });

export type NotificationDocument = InferSchemaType<typeof NotificationSchema>;
const existingNotificationModel = mongoose.models.Notification as mongoose.Model<NotificationDocument> | undefined;

if (existingNotificationModel) {
  // Keep enum values in sync during dev hot-reload without requiring server restart.
  const typePath = existingNotificationModel.schema.path("type") as unknown as { enumValues?: string[] };
  if (typePath && Array.isArray(typePath.enumValues)) {
    typePath.enumValues = [...NOTIFICATION_TYPES];
  }
}

export default existingNotificationModel || mongoose.model<NotificationDocument>("Notification", NotificationSchema);
