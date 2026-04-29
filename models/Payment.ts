import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { PAYMENT_STATUSES } from "./constants";

const PaymentSchema = new Schema(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "ServiceRequest", required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    workerId: { type: Schema.Types.ObjectId, ref: "WorkerProfile", required: true },
    amount: { type: Number, min: 0, required: true },
    platformFee: { type: Number, min: 0, default: 0 },
    payoutAmount: { type: Number, min: 0, required: true },
    provider: { type: String, enum: ["razorpay", "stripe", "cash"], required: true },
    providerOrderId: { type: String, trim: true },
    providerPaymentId: { type: String, trim: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: "pending", index: true },
    paidAt: { type: Date },
    refundedAt: { type: Date },
  },
  { timestamps: true }
);

PaymentSchema.index({ customerId: 1, createdAt: -1 });

export type PaymentDocument = InferSchemaType<typeof PaymentSchema>;

export default (mongoose.models.Payment as mongoose.Model<PaymentDocument>) ||
  mongoose.model<PaymentDocument>("Payment", PaymentSchema);
