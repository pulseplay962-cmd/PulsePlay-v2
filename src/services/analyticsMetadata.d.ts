export type CampaignMetadata = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
};
export type DeviceCategory = "mobile" | "tablet" | "desktop" | "unknown";
export function readCampaignParams(search: string): CampaignMetadata;
export function parseStoredCampaignMetadata(raw: string | null): CampaignMetadata | null;
export function hasCampaignMetadata(metadata: CampaignMetadata): boolean;
export function getDeviceCategory(userAgent: string): DeviceCategory;
