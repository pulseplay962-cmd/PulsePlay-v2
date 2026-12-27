export const CAMPAIGN_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

export function readCampaignParams(search) {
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
  });
}

export function parseStoredCampaignMetadata(raw) {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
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
    });
  } catch {
    return null;
  }
}

export function hasCampaignMetadata(metadata) {
  return CAMPAIGN_KEYS.some((key) => Boolean(metadata[key]));
}

export function getDeviceCategory(userAgent) {
  if (!userAgent) return "unknown";
  if (/iPad|Tablet|PlayBook|Silk/i.test(userAgent)) return "tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(userAgent)) return "mobile";
  return "desktop";
}
