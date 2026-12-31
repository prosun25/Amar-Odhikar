import type { StoredReport } from "./dbAdapter";

export function serializeReport(r: StoredReport, isStaff: boolean) {
  return {
    id: r.trackingId,
    category: r.category,
    description: r.description,
    district: r.district,
    location: r.location,
    anonymous: r.anonymous,
    name: !r.anonymous && isStaff ? r.name : undefined,
    phone: !r.anonymous && isStaff ? r.phone : undefined,
    evidenceUrl: r.evidenceUrl,
    evidenceName: r.evidenceName,
    status: r.status,
    createdAt: r.createdAt,
    timeline: r.timeline,
  };
}

/** Only links produced by /api/upload are accepted: they are rendered as links in the admin console. */
export function isAllowedEvidenceUrl(url: string) {
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(url)) return url.length <= 2_100_000;
  const cloud = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  return Boolean(cloud) && url.startsWith(`https://res.cloudinary.com/${cloud}/`);
}
