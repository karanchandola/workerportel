import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { DOCUMENT_REVIEW_STATUSES, DOCUMENT_TYPES } from "./constants";

const WorkerDocumentSchema = new Schema(
  {
    workerProfileId: { type: Schema.Types.ObjectId, ref: "WorkerProfile", required: true, index: true },
    docType: { type: String, enum: DOCUMENT_TYPES, required: true },
    fileUrl: { type: String, required: true, trim: true },
    fileName: { type: String, trim: true },
    docNumberMasked: { type: String, trim: true },
    reviewStatus: { type: String, enum: DOCUMENT_REVIEW_STATUSES, default: "pending", index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "Account" },
    reviewedAt: { type: Date },
    rejectionReason: { type: String, trim: true },
  },
  { timestamps: true }
);

WorkerDocumentSchema.index({ workerProfileId: 1, reviewStatus: 1 });

export type WorkerDocumentRecord = InferSchemaType<typeof WorkerDocumentSchema>;

export default (mongoose.models.WorkerDocument as mongoose.Model<WorkerDocumentRecord>) ||
  mongoose.model<WorkerDocumentRecord>("WorkerDocument", WorkerDocumentSchema);
