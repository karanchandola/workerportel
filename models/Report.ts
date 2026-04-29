import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { REPORT_REASON_TYPES, REPORT_STATUSES } from "./constants";

const ReportSchema = new Schema(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    reportedAccountId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    requestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest" },
    reasonType: { type: String, enum: REPORT_REASON_TYPES, required: true },
    details: { type: String, required: true, trim: true },
    status: { type: String, enum: REPORT_STATUSES, default: "open", index: true },
    actionTaken: { type: String, trim: true },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "Account" },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

ReportSchema.index({ status: 1, createdAt: -1 });

export type ReportDocument = InferSchemaType<typeof ReportSchema>;

export default (mongoose.models.Report as mongoose.Model<ReportDocument>) ||
  mongoose.model<ReportDocument>("Report", ReportSchema);
