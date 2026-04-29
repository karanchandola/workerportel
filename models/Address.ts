import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { GeoPointSchema } from "./common";

const AddressSchema = new Schema(
  {
    accountId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    label: { type: String, trim: true, default: "Home" },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, default: "India", trim: true },
    landmark: { type: String, trim: true },
    location: { type: GeoPointSchema, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AddressSchema.index({ accountId: 1, isDefault: -1, createdAt: -1 });
AddressSchema.index({ location: "2dsphere" });

export type AddressDocument = InferSchemaType<typeof AddressSchema>;

export default (mongoose.models.Address as mongoose.Model<AddressDocument>) ||
  mongoose.model<AddressDocument>("Address", AddressSchema);
