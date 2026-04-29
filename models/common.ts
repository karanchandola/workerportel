import { Schema } from "mongoose";

export const GeoPointSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (value: number[]) => Array.isArray(value) && value.length === 2,
        message: "GeoJSON Point coordinates must be [lng, lat]",
      },
    },
  },
  { _id: false }
);
