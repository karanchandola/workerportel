import mongoose, { Schema, type InferSchemaType } from "mongoose";

const ServiceCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    icon: { type: String, trim: true },
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ServiceCategorySchema.index({ name: 1 }, { unique: true });

export type ServiceCategoryDocument = InferSchemaType<typeof ServiceCategorySchema>;

export default (mongoose.models.ServiceCategory as mongoose.Model<ServiceCategoryDocument>) ||
  mongoose.model<ServiceCategoryDocument>("ServiceCategory", ServiceCategorySchema);
