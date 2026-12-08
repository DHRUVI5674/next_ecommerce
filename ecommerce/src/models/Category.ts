import {
  Schema,
  models,
  model,
  type InferSchemaType,
  type Model,
} from "mongoose";

const CategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export type CategoryDocument = InferSchemaType<typeof CategorySchema>;

const Category: Model<CategoryDocument> =
  (models.Category as Model<CategoryDocument>) ||
  model<CategoryDocument>("Category", CategorySchema);

export default Category;
