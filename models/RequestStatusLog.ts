import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { REQUEST_STATUSES } from "./constants";

const RequestStatusLogSchema = new Schema(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest", required: true, index: true },
    fromStatus: { type: String, enum: REQUEST_STATUSES },
    toStatus: { type: String, enum: REQUEST_STATUSES, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    note: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

RequestStatusLogSchema.index({ requestId: 1, createdAt: 1 });

export type RequestStatusLogDocument = InferSchemaType<typeof RequestStatusLogSchema>;

export default (mongoose.models.RequestStatusLog as mongoose.Model<RequestStatusLogDocument>) ||
  mongoose.model<RequestStatusLogDocument>("RequestStatusLog", RequestStatusLogSchema);
