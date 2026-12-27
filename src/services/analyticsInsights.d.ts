export type AnalyticsInsightEvent = {
  event_type: string;
  session_id?: string | null;
  page_path?: string | null;
  created_at: string;
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
};

export type AnalyticsInsightReport = {
  totalSessions: number;
  convertedSessions: number;
  overallConversionRate: number;
  landingPageBreakdown: Array<{
    path: string;
    sessions: number;
    conversions: number;
    conversionRate: number;
  }>;
  sourcePerformance: Array<{
    label: string;
    sessions: number;
    conversions: number;
    pageViews: number;
    conversionRate: number;
  }>;
  journeyBreakdown: Array<{
    path: string;
    sessions: number;
    conversions: number;
    conversionRate: number;
  }>;
};

export function buildAnalyticsInsights(
  events: AnalyticsInsightEvent[],
  now: Date | string | number
): AnalyticsInsightReport;
