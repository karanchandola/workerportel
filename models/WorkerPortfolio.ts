import mongoose, { Schema, type InferSchemaType } from "mongoose";

const WorkerPortfolioSchema = new Schema(
  {
    workerProfileId: { type: Schema.Types.ObjectId, ref: "WorkerProfile", required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    beforeImageUrl: { type: String, trim: true },
    afterImageUrl: { type: String, trim: true },
    workDate: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

WorkerPortfolioSchema.index({ workerProfileId: 1, createdAt: -1 });

export type WorkerPortfolioDocument = InferSchemaType<typeof WorkerPortfolioSchema>;

export default (mongoose.models.WorkerPortfolio as mongoose.Model<WorkerPortfolioDocument>) ||
  mongoose.model<WorkerPortfolioDocument>("WorkerPortfolio", WorkerPortfolioSchema);
