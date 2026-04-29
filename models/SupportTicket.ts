import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { SUPPORT_PRIORITIES, SUPPORT_STATUSES } from "./constants";

const SupportTicketSchema = new Schema(
  {
    createdBy: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    requestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest" },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: SUPPORT_PRIORITIES, default: "medium", index: true },
    status: { type: String, enum: SUPPORT_STATUSES, default: "open", index: true },
    assignedAdminId: { type: Schema.Types.ObjectId, ref: "Account" },
  },
  { timestamps: true }
);

SupportTicketSchema.index({ status: 1, priority: 1, createdAt: -1 });

export type SupportTicketDocument = InferSchemaType<typeof SupportTicketSchema>;

export default (mongoose.models.SupportTicket as mongoose.Model<SupportTicketDocument>) ||
  mongoose.model<SupportTicketDocument>("SupportTicket", SupportTicketSchema);
