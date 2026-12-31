import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ReportStatusType = "Submitted" | "Under Review" | "Referred" | "Resolved";

export interface ITimelineEntry {
  status: ReportStatusType;
  note: string;
  updatedBy?: string;
  at: Date;
}

export interface IReport extends Document {
  trackingId: string;
  category: string;
  description: string;
  district: string;
  location: string;
  anonymous: boolean;
  name?: string;
  phone?: string;
  userEmail?: string;
  evidenceUrl?: string;
  evidenceName?: string;
  status: ReportStatusType;
  timeline: ITimelineEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const TimelineSchema = new Schema<ITimelineEntry>(
  {
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Referred", "Resolved"],
      required: true,
    },
    note: { type: String, required: true },
    updatedBy: { type: String },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ReportSchema = new Schema<IReport>(
  {
    trackingId: { type: String, required: true, unique: true, uppercase: true, index: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    district: { type: String, required: true },
    location: { type: String, default: "" },
    anonymous: { type: Boolean, default: true },
    name: { type: String },
    phone: { type: String },
    userEmail: { type: String, lowercase: true },
    evidenceUrl: { type: String },
    evidenceName: { type: String },
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Referred", "Resolved"],
      default: "Submitted",
    },
    timeline: { type: [TimelineSchema], default: [] },
  },
  { timestamps: true }
);

export const ReportModel: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema);
