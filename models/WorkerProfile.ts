import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { ALLOWED_RADIUS_KM, VERIFICATION_STATUSES } from "./constants";
import { GeoPointSchema } from "./common";

const WorkerProfileSchema = new Schema(
  {
    accountId: { type: Schema.Types.ObjectId, ref: "Account", required: true, unique: true },
    categories: [{ type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true }],
    bio: { type: String, trim: true, default: "" },
    yearsExperience: { type: Number, min: 0, default: 0 },
    hourlyRate: { type: Number, min: 0, required: true },
    isAvailable: { type: Boolean, default: false, index: true },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
      index: true,
    },
    isPremium: { type: Boolean, default: false, index: true },
    ratingAvg: { type: Number, min: 0, max: 5, default: 0 },
    ratingCount: { type: Number, min: 0, default: 0 },
    completedJobs: { type: Number, min: 0, default: 0 },
    serviceRadiusKm: { type: Number, enum: ALLOWED_RADIUS_KM, default: 10 },
    currentLocation: { type: GeoPointSchema, required: true },
    declineStats: {
      totalDeclines: { type: Number, default: 0, min: 0 },
      lastDeclineReason: { type: String, trim: true, default: "" },
    },
    portfolioCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

WorkerProfileSchema.index({ currentLocation: "2dsphere" });
WorkerProfileSchema.index({ categories: 1, isAvailable: 1 });
WorkerProfileSchema.index({ isAvailable: 1, verificationStatus: 1, isPremium: 1, ratingAvg: -1 });

export type WorkerProfileDocument = InferSchemaType<typeof WorkerProfileSchema>;

export default (mongoose.models.WorkerProfile as mongoose.Model<WorkerProfileDocument>) ||
  mongoose.model<WorkerProfileDocument>("WorkerProfile", WorkerProfileSchema);
