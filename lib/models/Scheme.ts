import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISchemeDoc extends Document {
  schemeId: string;
  name: string;
  nameBn: string;
  category: string;
  ministry: string;
  benefit: string;
  amountMonthly?: number;
  summary: string;
  criteria: string[];
  documents: string[];
  howToApply: string[];
  applyUrl?: string;
}

const SchemeSchema = new Schema<ISchemeDoc>(
  {
    schemeId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    nameBn: { type: String, required: true },
    category: { type: String, required: true },
    ministry: { type: String, required: true },
    benefit: { type: String, required: true },
    amountMonthly: { type: Number },
    summary: { type: String, required: true },
    criteria: { type: [String], default: [] },
    documents: { type: [String], default: [] },
    howToApply: { type: [String], default: [] },
    applyUrl: { type: String },
  },
  { timestamps: true }
);

export const SchemeModel: Model<ISchemeDoc> =
  mongoose.models.Scheme || mongoose.model<ISchemeDoc>("Scheme", SchemeSchema);
