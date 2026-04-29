import mongoose, { Schema, type InferSchemaType } from "mongoose";

const WorkerCategoryChangeRequestSchema = new Schema(
  {
    workerProfileId: { type: Schema.Types.ObjectId, ref: "WorkerProfile", required: true, index: true },
    requestedByAccountId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    currentCategories: [{ type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true }],
    requestedCategories: [{ type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true }],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    adminNote: { type: String, trim: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "Account" },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

WorkerCategoryChangeRequestSchema.index({ workerProfileId: 1, status: 1, createdAt: -1 });

export type WorkerCategoryChangeRequestDocument = InferSchemaType<typeof WorkerCategoryChangeRequestSchema>;

export default (
  mongoose.models.WorkerCategoryChangeRequest as mongoose.Model<WorkerCategoryChangeRequestDocument>
) || mongoose.model<WorkerCategoryChangeRequestDocument>("WorkerCategoryChangeRequest", WorkerCategoryChangeRequestSchema);
