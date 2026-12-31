import { rateLimit } from "@/lib/rateLimit";
import { NextResponse } from "next/server";
import crypto from "crypto";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

function matchesType(b: Buffer, type: string) {
  if (type === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (type === "image/png") return b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  if (type === "image/gif") return b.subarray(0, 4).toString() === "GIF8";
  return b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP";
}

export async function POST(req: Request) {
  try {
    const limited = await rateLimit(req, "upload", 30, 3600);
    if (limited) return limited;

    const formData = await req.formData().catch(() => null);
    if (!formData) return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    const file = formData.get("file");

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, or GIF images are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File size must be 4 MB or smaller." }, { status: 400 });
    }

    if (!matchesType(Buffer.from(await file.slice(0, 12).arrayBuffer()), file.type)) {
      return NextResponse.json({ error: "The file is not a valid image." }, { status: 400 });
    }

    const fileName = "name" in file && typeof file.name === "string" ? file.name : "evidence.jpg";
    const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
    const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
    const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

    // 1. Live Cloudinary Upload when CLOUDINARY_CLOUD_NAME + keys are configured
    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.round(Date.now() / 1000).toString();
      const folder = "amar_odhikar/evidence";
      const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash("sha1").update(toSign).digest("hex");

      const cloudForm = new FormData();
      cloudForm.append("file", file);
      cloudForm.append("api_key", apiKey);
      cloudForm.append("timestamp", timestamp);
      cloudForm.append("folder", folder);
      cloudForm.append("signature", signature);

      const resp = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: cloudForm,
      });

      const data = await resp.json();
      if (!resp.ok || !data.secure_url) {
        console.error("Cloudinary upload error:", data);
        return NextResponse.json(
          { error: data?.error?.message || "Cloudinary upload failed." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        url: String(data.secure_url),
        fileName,
        provider: "cloudinary",
      });
    }

    // 2. Fallback when CLOUDINARY_CLOUD_NAME is not yet configured:
    // Store compact base64 data URL (<= 1.5 MB) directly in MongoDB so uploads still work seamlessly!
    if (file.size > 1.5 * 1024 * 1024) {
      return NextResponse.json(
        {
          error:
            "Please select an image under 1.5 MB (or add CLOUDINARY_CLOUD_NAME in .env.local for up to 4 MB).",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;

    return NextResponse.json({
      url: dataUrl,
      fileName,
      provider: "mongodb-inline",
    });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json({ error: "Failed to upload evidence image." }, { status: 500 });
  }
}
