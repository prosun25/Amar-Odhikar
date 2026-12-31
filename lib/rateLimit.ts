import { createHmac } from "crypto";
import mongoose, { Schema } from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "./mongodb";

const RateSchema = new Schema({ _id: String, count: Number, expiresAt: { type: Date, expires: 0 } }, { versionKey: false });
const RateModel: mongoose.Model<any> = mongoose.models.RateLimit || mongoose.model("RateLimit", RateSchema);
const memory = new Map<string, number>();

/** Only a keyed hash of the IP is stored, so anonymous reporters are not traceable from the database. */
function clientKey(req: Request) {
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  return createHmac("sha256", process.env.JWT_SECRET || "dev").update(ip).digest("hex").slice(0, 24);
}

/** Returns a 429 response once `max` requests were made in the current window, otherwise null. */
export async function rateLimit(req: Request, name: string, max: number, windowSec: number) {
  const window = Math.floor(Date.now() / (windowSec * 1000));
  const id = `${name}:${clientKey(req)}:${window}`;
  let count: number;
  try {
    await connectDB();
    const doc = await RateModel.findOneAndUpdate(
      { _id: id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowSec * 1000) } },
      { upsert: true, returnDocument: "after" }
    ).lean();
    count = (doc as any).count;
  } catch {
    if (memory.size > 5000) memory.clear();
    count = (memory.get(id) ?? 0) + 1;
    memory.set(id, count);
  }
  if (count <= max) return null;
  return NextResponse.json({ error: "Too many attempts. Please wait a while and try again." }, { status: 429 });
}
