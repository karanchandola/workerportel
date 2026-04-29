import mongoose, { Schema, type InferSchemaType } from "mongoose";

const AvailabilitySlotSchema = new Schema(
  {
    workerProfileId: { type: Schema.Types.ObjectId, ref: "WorkerProfile", required: true, index: true },
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

AvailabilitySlotSchema.index(
  { workerProfileId: 1, dayOfWeek: 1, startTime: 1, endTime: 1 },
  { unique: true }
);

export type AvailabilitySlotDocument = InferSchemaType<typeof AvailabilitySlotSchema>;

export default (mongoose.models.AvailabilitySlot as mongoose.Model<AvailabilitySlotDocument>) ||
  mongoose.model<AvailabilitySlotDocument>("AvailabilitySlot", AvailabilitySlotSchema);
