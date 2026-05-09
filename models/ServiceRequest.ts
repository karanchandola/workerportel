import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { ALLOWED_RADIUS_KM, PAYMENT_MODES, REQUEST_STATUSES } from "./constants";

const FullAddressSchema = new Schema(
  {
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, default: "India", trim: true },
    landmark: { type: String, trim: true },
    lat: { type: Number },
    lng: { type: Number },
  },
  { _id: false }
);

const ServiceRequestSchema = new Schema(
  {
    requestCode: { type: String, required: true, unique: true, index: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    workerId: { type: Schema.Types.ObjectId, ref: "WorkerProfile", required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true, index: true },
    addressId: { type: Schema.Types.ObjectId, ref: "Address", required: true },
    issueTitle: { type: String, required: true, trim: true },
    issueDescription: { type: String, required: true, trim: true },
    issueImageUrls: [{ type: String, trim: true }],
    customerAddressMasked: { type: String, required: true, trim: true },
    customerAddressFull: { type: FullAddressSchema, required: true },
    addressVisibleToWorker: { type: Boolean, default: false },
    contactVisibleToWorker: { type: Boolean, default: false },
    requestedRadiusKm: { type: Number, enum: ALLOWED_RADIUS_KM, required: true },
    scheduledStart: { type: Date, required: true },
    scheduledEnd: { type: Date },
    status: { type: String, enum: REQUEST_STATUSES, default: "requested", index: true },
    quotedAmount: { type: Number, min: 0 },
    finalAmount: { type: Number, min: 0 },
    paymentMode: { type: String, enum: PAYMENT_MODES, default: "both" },
    completionPin: { type: String, minlength: 6, maxlength: 6 },
    completionPinIssuedAt: { type: Date },
    completionProofImageUrls: [{ type: String, trim: true }],
    completedVerifiedByPinAt: { type: Date },
    acceptedAt: { type: Date },
    declinedAt: { type: Date },
    declineReason: { type: String, trim: true },
    cancelledAt: { type: Date },
    cancellationReason: { type: String, trim: true },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

ServiceRequestSchema.index({ customerId: 1, createdAt: -1 });
ServiceRequestSchema.index({ workerId: 1, status: 1, scheduledStart: 1 });
ServiceRequestSchema.index({ categoryId: 1, status: 1 });

export type ServiceRequestDocument = InferSchemaType<typeof ServiceRequestSchema>;

export default (mongoose.models.ServiceRequest as mongoose.Model<ServiceRequestDocument>) ||
  mongoose.model<ServiceRequestDocument>("ServiceRequest", ServiceRequestSchema);
