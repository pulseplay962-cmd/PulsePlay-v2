import { supabase } from "../lib/supabase";
import { retryAnalyticsWrite } from "./analyticsRetry.js";
import {
  getDeviceCategory,
  hasCampaignMetadata,
  parseStoredCampaignMetadata,
  readCampaignParams,
  type CampaignMetadata,
} from "./analyticsMetadata.js";

console.log("🔥 PULSEPLAY ANALYTICS SERVICE LOADED");

const SESSION_KEY = "pulseplay_analytics_session";
const CAMPAIGN_SESSION_KEY = "pulseplay_analytics_campaign";
const PAGE_VIEW_DEDUPE_MS = 1500;
const CLIENT_ERROR_DEDUPE_MS = 10000;

let fallbackSessionId: string | null = null;
let firstTouchCampaign: CampaignMetadata | null = null;
let lastPageView: { path: string; timestamp: number } | null = null;
const recentClientErrors = new Map<string, number>();


/*
 * ======================================
 * Types
 * ======================================
 */

export type AnalyticsEvent = {

  id: string;

  session_id: string;

  event_type: string;

  page_path: string;

  page_title: string;

  referrer: string | null;

  user_agent: string | null;

  device_category?: "mobile" | "tablet" | "desktop" | "unknown" | null;

  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;

  created_at: string;

  content_type: string | null;

  content_id: string | null;

  content_title: string | null;

};


export type AnalyticsSummary = {

  totalEvents: number;

  totalPageViews: number;

  uniqueSessions: number;

  newsViews: number;

  gameViews: number;

  storeViews: number;

  streamViews: number;

};


export type AnalyticsPage = {

  pagePath: string;

  views: number;

};


export type AnalyticsContent = {

  contentId: string | null;

  contentTitle: string;

  contentType: string;

  views: number;

};


export type AnalyticsDaily = {

  date: string;

  views: number;

};


/*
 * ======================================
 * Session Tracking
 * ======================================
 */

function generateSessionId(): string {

  return (
    "pp_" +
    Date.now().toString(36) +
    "_" +
    Math.random()
      .toString(36)
      .substring(2, 11)
  );

}


function getSessionId(): string {
  if (fallbackSessionId) return fallbackSessionId;

  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) {
      fallbackSessionId = existing;
      return existing;
    }

    fallbackSessionId = generateSessionId();
    sessionStorage.setItem(SESSION_KEY, fallbackSessionId);
    return fallbackSessionId;
  } catch {
    // Keep one in-memory ID for the lifetime of this page if storage is blocked.
    fallbackSessionId = generateSessionId();
    return fallbackSessionId;
  }
}

function getCampaignMetadata(): CampaignMetadata {
  if (firstTouchCampaign) return firstTouchCampaign;

  try {
    const stored = parseStoredCampaignMetadata(
      sessionStorage.getItem(CAMPAIGN_SESSION_KEY),
    );
    if (stored && hasCampaignMetadata(stored)) {
      firstTouchCampaign = stored;
      return stored;
    }
  } catch {
    // Storage can be unavailable in privacy-restricted browser contexts.
  }

  const current = readCampaignParams(window.location.search);
  firstTouchCampaign = current;

  if (hasCampaignMetadata(current)) {
    try {
      sessionStorage.setItem(CAMPAIGN_SESSION_KEY, JSON.stringify(current));
    } catch {
      // In-memory first-touch attribution remains available for this page.
    }
  }

  return current;
}


/*
 * ======================================
 * Track Event
 * ======================================
 */

const ANALYTICS_MAX_ATTEMPTS = 3;
const ANALYTICS_RETRY_DELAYS_MS = [300, 900];

function generateEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  // RFC 4122-style UUID fallback for older browser contexts.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    const value = character === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

/*
 * Use the same client-generated primary key for every retry. A plain INSERT
 * keeps anonymous tracking compatible with the table's admin-only SELECT
 * policy. If a retry follows an uncertain successful write, PostgreSQL's
 * duplicate-primary-key response means the event is already safely stored.
 */
export async function trackEvent({
  eventType,
  pagePath,
  pageTitle,
  contentType,
  contentId,
  contentTitle,
}: {
  eventType: string;
  pagePath?: string;
  pageTitle?: string;
  contentType?: string;
  contentId?: string;
  contentTitle?: string;
}) {
  const eventId = generateEventId();

  try {
    const sessionId = getSessionId();
    const referrer = document.referrer || null;
    const userAgent = navigator.userAgent || null;

    const payload = {
      id: eventId,
      session_id: sessionId,
      event_type: eventType,
      page_path: pagePath || window.location.pathname,
      page_title: pageTitle || document.title,
      content_type: contentType || null,
      content_id: contentId || null,
      content_title: contentTitle || null,
      referrer,
      user_agent: userAgent,
      device_category: getDeviceCategory(userAgent || ""),
      ...getCampaignMetadata(),
    };

    console.debug("📊 PULSEPLAY ANALYTICS EVENT:", {
      id: eventId,
      event_type: payload.event_type,
      page_path: payload.page_path,
      attempt_limit: ANALYTICS_MAX_ATTEMPTS,
    });

    const retryResult = await retryAnalyticsWrite(
      async () => {
        const { error } = await supabase
          .from("analytics_events")
          .insert(payload);

        // The same event ID is reused for retries. A duplicate means an
        // earlier attempt reached the database, so treat it as acknowledged.
        if (error?.code === "23505") return null;

        return error
          ? { code: error.code, message: error.message }
          : null;
      },
      {
        maxAttempts: ANALYTICS_MAX_ATTEMPTS,
        delays: ANALYTICS_RETRY_DELAYS_MS,
        wait,
        onFailure: ({ attempt, maxAttempts, error }) => {
          const writeError = error as { code?: string; message?: string };
          console.error("❌ PULSEPLAY ANALYTICS INSERT ATTEMPT FAILED:", {
            id: eventId,
            event_type: eventType,
            page_path: payload.page_path,
            attempt,
            maxAttempts,
            code: writeError.code,
            message: writeError.message ?? String(error),
          });
        },
      },
    );

    if (retryResult.success) {
      console.debug("✅ PULSEPLAY ANALYTICS EVENT ACKNOWLEDGED:", {
        id: eventId,
        event_type: eventType,
        page_path: payload.page_path,
        attempt: retryResult.attempt,
      });
      return payload;
    }

    console.error("❌ PULSEPLAY ANALYTICS EVENT DROPPED AFTER RETRIES:", {
      id: eventId,
      event_type: eventType,
      page_path: pagePath || window.location.pathname,
      attempts: retryResult.attempts,
    });

    return null;
  } catch (error) {
    console.error("❌ PULSEPLAY ANALYTICS UNEXPECTED ERROR:", {
      id: eventId,
      event_type: eventType,
      error,
    });

    return null;
  }
}


/*
 * ======================================
 * Track Page View
 * ======================================
 */

export async function trackPageView(
  pagePath?: string,
  options?: {
    contentType?: string;
    contentId?: string;
    contentTitle?: string;
  },
) {
  const path = pagePath || window.location.pathname;
  const now = Date.now();

  // React StrictMode can replay mount effects in development. Ignore only
  // an immediate duplicate for the same path; later visits still count.
  if (
    lastPageView?.path === path &&
    now - lastPageView.timestamp < PAGE_VIEW_DEDUPE_MS
  ) {
    return null;
  }

  lastPageView = { path, timestamp: now };

  return trackEvent({
    eventType: "page_view",
    pagePath: path,
    pageTitle: document.title,
    contentType: options?.contentType,
    contentId: options?.contentId,
    contentTitle: options?.contentTitle,
  });
}

export function trackClientError(source: string, errorName: string) {
  const safeSource = source.slice(0, 40);
  const safeName = errorName.replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 80) || "Error";
  const key = `${safeSource}:${safeName}`;
  const now = Date.now();
  const previous = recentClientErrors.get(key) || 0;

  if (now - previous < CLIENT_ERROR_DEDUPE_MS) return null;
  recentClientErrors.set(key, now);

  return trackEvent({
    eventType: "client_error",
    contentType: safeSource,
    contentTitle: safeName,
  });
}


/*
 * ======================================
 * Get All Analytics Events
 * ======================================
 */

export async function getAnalyticsEvents(

  limit = 500

): Promise<AnalyticsEvent[]> {


  const {
    data,
    error,
  } = await supabase

    .from("analytics_events")

    .select("*")

    .order(
      "created_at",
      {
        ascending: false,
      }
    )

    .limit(limit);


  if (error) {

    console.error(
      "❌ ANALYTICS EVENTS ERROR:",
      error
    );

    throw error;

  }


  return (
    (data || []) as AnalyticsEvent[]
  );

}


/*
 * ======================================
 * Get Analytics Summary
 * ======================================
 */

export async function getAnalyticsSummary():

  Promise<AnalyticsSummary> {


  const events =
    await getAnalyticsEvents();


  const pageViews =
    events.filter(
      event =>
        event.event_type ===
        "page_view"
    );


  const uniqueSessions =
    new Set(
      events
        .map(
          event =>
            event.session_id
        )
        .filter(Boolean)
    ).size;


  const newsViews =
    pageViews.filter(
      event =>
        event.content_type ===
        "news"
    ).length;


  const gameViews =
    pageViews.filter(
      event =>
        event.content_type ===
        "game"
    ).length;


  const storeViews =
    pageViews.filter(
      event =>
        event.page_path ===
        "/store" ||
        event.content_type ===
        "store"
    ).length;


  const streamViews =
    pageViews.filter(
      event =>
        event.page_path ===
        "/streams" ||
        event.content_type ===
        "stream"
    ).length;


  return {

    totalEvents:
      events.length,

    totalPageViews:
      pageViews.length,

    uniqueSessions,

    newsViews,

    gameViews,

    storeViews,

    streamViews,

  };

}


/*
 * ======================================
 * Get Top Pages
 * ======================================
 */

export async function getTopPages(

  limit = 10

): Promise<AnalyticsPage[]> {


  const events =
    await getAnalyticsEvents();


  const counts =
    new Map<string, number>();


  events

    .filter(
      event =>
        event.event_type ===
        "page_view"
    )

    .forEach(
      event => {

        const path =
          event.page_path ||
          "/";


        counts.set(
          path,
          (counts.get(path) || 0) + 1
        );

      }
    );


  return Array.from(
    counts.entries()
  )

    .map(
      ([pagePath, views]) => ({

        pagePath,

        views,

      })
    )

    .sort(
      (a, b) =>
        b.views - a.views
    )

    .slice(0, limit);

}


/*
 * ======================================
 * Get Top Content
 * ======================================
 */

export async function getTopContent(

  limit = 10

): Promise<AnalyticsContent[]> {


  const events =
    await getAnalyticsEvents();


  const counts =
    new Map<
      string,
      AnalyticsContent
    >();


  events

    .filter(
      event =>
        event.event_type ===
          "page_view" &&
        event.content_title
    )

    .forEach(
      event => {

        const key =
          `${event.content_type || "content"}:${event.content_id || event.content_title}`;


        const existing =
          counts.get(key);


        if (existing) {

          existing.views += 1;

        } else {

          counts.set(
            key,
            {

              contentId:
                event.content_id,

              contentTitle:
                event.content_title ||
                "Untitled",

              contentType:
                event.content_type ||
                "content",

              views: 1,

            }
          );

        }

      }
    );


  return Array.from(
    counts.values()
  )

    .sort(
      (a, b) =>
        b.views - a.views
    )

    .slice(0, limit);

}


/*
 * ======================================
 * Get Recent Activity
 * ======================================
 */

export async function getRecentActivity(

  limit = 10

): Promise<AnalyticsEvent[]> {


  return getAnalyticsEvents(
    limit
  );

}


/*
 * ======================================
 * Get Daily Page Views
 * ======================================
 */

export async function getDailyPageViews(

  days = 7

): Promise<AnalyticsDaily[]> {


  const events =
    await getAnalyticsEvents(
      1000
    );


  const pageViews =
    events.filter(
      event =>
        event.event_type ===
        "page_view"
    );


  const today =
    new Date();


  const daily =
    new Map<string, number>();


  for (
    let i = days - 1;
    i >= 0;
    i--
  ) {


    const date =
      new Date(today);


    date.setDate(
      today.getDate() - i
    );


    const key =
      date
        .toISOString()
        .split("T")[0];


    daily.set(
      key,
      0
    );

  }


  pageViews.forEach(
    event => {

      const key =
        new Date(
          event.created_at
        )
          .toISOString()
          .split("T")[0];


      if (
        daily.has(key)
      ) {

        daily.set(
          key,
          (daily.get(key) || 0) + 1
        );

      }

    }
  );


  return Array.from(
    daily.entries()
  ).map(
    ([date, views]) => ({

      date,

      views,

    })
  );

}


/*
 * ======================================
 * Get News Analytics
 * ======================================
 */

export async function getNewsAnalytics(

  limit = 10

): Promise<AnalyticsContent[]> {


  const content =
    await getTopContent(
      100
    );


  return content

    .filter(
      item =>
        item.contentType ===
        "news"
    )

    .slice(0, limit);

}


/*
 * ======================================
 * Get Game Analytics
 * ======================================
 */

export async function getGameAnalytics(

  limit = 10

): Promise<AnalyticsContent[]> {


  const content =
    await getTopContent(
      100
    );


  return content

    .filter(
      item =>
        item.contentType ===
        "game"
    )

    .slice(0, limit);

}