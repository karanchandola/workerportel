import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { REVIEW_MODERATION_STATUSES, REVIEW_TARGET_TYPES } from "./constants";

const ReviewSchema = new Schema(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest", required: true, index: true },
    fromAccountId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    toAccountId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    targetType: { type: String, enum: REVIEW_TARGET_TYPES, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true },
    imageUrls: [{ type: String, trim: true }],
    isFlagged: { type: Boolean, default: false },
    moderationStatus: { type: String, enum: REVIEW_MODERATION_STATUSES, default: "visible" },
  },
  { timestamps: true }
);

ReviewSchema.index({ requestId: 1, fromAccountId: 1, toAccountId: 1 }, { unique: true });
ReviewSchema.index({ toAccountId: 1, createdAt: -1 });

export type ReviewDocument = InferSchemaType<typeof ReviewSchema>;

export default (mongoose.models.Review as mongoose.Model<ReviewDocument>) ||
  mongoose.model<ReviewDocument>("Review", ReviewSchema);
