import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IHelpCenterDoc extends Document {
  centerId: string;
  name: string;
  type: "Legal Aid" | "Social Services" | "Women & Children" | "Disability" | "NGO";
  district: string;
  address: string;
  phone: string;
  hours: string;
}

const HelpCenterSchema = new Schema<IHelpCenterDoc>(
  {
    centerId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["Legal Aid", "Social Services", "Women & Children", "Disability", "NGO"],
      required: true,
    },
    district: { type: String, required: true, index: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    hours: { type: String, required: true },
  },
  { timestamps: true }
);

export const HelpCenterModel: Model<IHelpCenterDoc> =
  mongoose.models.HelpCenter || mongoose.model<IHelpCenterDoc>("HelpCenter", HelpCenterSchema);
