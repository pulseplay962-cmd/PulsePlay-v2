export const CAMPAIGN_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type CampaignMetadata = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
};

export type DeviceCategory = "mobile" | "tablet" | "desktop" | "unknown";

export function readCampaignParams(search: string): CampaignMetadata {
  const params = new URLSearchParams(search);
  return CAMPAIGN_KEYS.reduce((result, key) => {
    const value = params.get(key)?.replace(/[\\u0000-\\u001f\\u007f]/g, "").trim().slice(0, 200);
    result[key] = value || null;
    return result;
  }, {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_term: null,
    utm_content: null,
  } as CampaignMetadata);
}

export function parseStoredCampaignMetadata(raw: string | null): CampaignMetadata | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return CAMPAIGN_KEYS.reduce((result, key) => {
      const value = parsed[key];
      result[key] = typeof value === "string"
        ? value.replace(/[\\u0000-\\u001f\\u007f]/g, "").trim().slice(0, 200) || null
        : null;
      return result;
    }, {
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      utm_term: null,
      utm_content: null,
    } as CampaignMetadata);
  } catch {
    return null;
  }
}

export function hasCampaignMetadata(metadata: CampaignMetadata): boolean {
  return CAMPAIGN_KEYS.some((key) => Boolean(metadata[key]));
}

export function getDeviceCategory(userAgent: string): DeviceCategory {
  if (!userAgent) return "unknown";
  if (/iPad|Tablet|PlayBook|Silk/i.test(userAgent)) return "tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(userAgent)) return "mobile";
  return "desktop";
}
