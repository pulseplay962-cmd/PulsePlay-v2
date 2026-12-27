export type ConversionEvent = {
  event_type: string;
  session_id?: string | null;
  created_at: string;
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
};

export type ConversionBreakdown = {
  label: string;
  events: number;
  sessions: number;
};

export function buildConversionBreakdowns(
  events: ConversionEvent[],
  now: Date
): {
  conversionBreakdown: ConversionBreakdown[];
  campaignConversionBreakdown: ConversionBreakdown[];
};
