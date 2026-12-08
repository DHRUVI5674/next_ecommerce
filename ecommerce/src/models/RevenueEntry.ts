import {
  Schema,
  models,
  model,
  type InferSchemaType,
  type Model,
} from "mongoose";

const RevenueEntrySchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// One SALE and one REFUND entry per order at most — prevents duplicates
// when an order status is updated more than once.
RevenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

export type RevenueEntryDocument = InferSchemaType<typeof RevenueEntrySchema>;

const RevenueEntry: Model<RevenueEntryDocument> =
  (models.RevenueEntry as Model<RevenueEntryDocument>) ||
  model<RevenueEntryDocument>("RevenueEntry", RevenueEntrySchema);

export default RevenueEntry;
