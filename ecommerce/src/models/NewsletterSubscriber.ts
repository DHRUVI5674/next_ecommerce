import {
  Schema,
  models,
  model,
  type InferSchemaType,
  type Model,
} from "mongoose";

const NewsletterSubscriberSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    source: {
      type: String,
      default: "site",
      trim: true,
    },
  },
  { timestamps: true }
);

export type NewsletterSubscriberDocument = InferSchemaType<
  typeof NewsletterSubscriberSchema
>;

const NewsletterSubscriber: Model<NewsletterSubscriberDocument> =
  (models.NewsletterSubscriber as Model<NewsletterSubscriberDocument>) ||
  model<NewsletterSubscriberDocument>(
    "NewsletterSubscriber",
    NewsletterSubscriberSchema
  );

export default NewsletterSubscriber;
