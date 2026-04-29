import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { ACCOUNT_STATUSES, ROLES } from "./constants";
import { GeoPointSchema } from "./common";

const AccountSchema = new Schema(
    {
        clerkUserId: { type: String, required: true, unique: true, index: true },
        role: { type: String, enum: ROLES, required: true, default: "user", index: true },
        fullName: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, trim: true },
        avatarUrl: { type: String, trim: true },
        status: { type: String, enum: ACCOUNT_STATUSES, default: "active", index: true },
        homeLocation: { type: GeoPointSchema, required: false },
    },
    { timestamps: true }
);

AccountSchema.index({ homeLocation: "2dsphere" });

export type AccountDocument = InferSchemaType<typeof AccountSchema>;

export default (mongoose.models.Account as mongoose.Model<AccountDocument>) ||
    mongoose.model<AccountDocument>("Account", AccountSchema);
