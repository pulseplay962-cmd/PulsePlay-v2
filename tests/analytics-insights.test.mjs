import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalyticsInsights } from "../src/services/analyticsInsights.js";

const now = new Date("2026-12-27T12:00:00.000Z");
function event(overrides = {}) {
  return { event_type: "page_view", session_id: "session-1", page_path: "/", created_at: "2026-12-27T10:00:00.000Z", referrer: null, utm_source: null, utm_medium: null, utm_campaign: null, ...overrides };
}

test("groups landing pages and counts converted sessions once", () => {
  const result = buildAnalyticsInsights([
    event(),
    event({ page_path: "/games", created_at: "2026-12-27T10:01:00.000Z" }),
    event({ event_type: "affiliate_click", page_path: "/games", created_at: "2026-12-27T10:02:00.000Z" }),
    event({ event_type: "feedback_submit", page_path: "/games", created_at: "2026-12-27T10:02:30.000Z" }),
    event({ session_id: "session-2", page_path: "/games", created_at: "2026-12-27T11:00:00.000Z" }),
  ], now);
  assert.equal(result.totalSessions, 2);
  assert.equal(result.convertedSessions, 1);
  assert.equal(result.overallConversionRate, 50);
  assert.equal(result.landingPageBreakdown[0].conversions, 2);
  assert.equal(result.landingPageBreakdown[0].conversionRate, 100);
  assert.deepEqual(result.landingPageBreakdown[0], { path: "/", sessions: 1, conversions: 1, conversionRate: 100 });
});

test("compares traffic sources using first-touch page-view attribution", () => {
  const result = buildAnalyticsInsights([
    event({ utm_source: "facebook", utm_medium: "social", utm_campaign: "winter" }),
    event({ event_type: "community_signup", created_at: "2026-12-27T10:03:00.000Z" }),
    event({ session_id: "session-2", utm_source: "twitch", utm_medium: "social", created_at: "2026-12-27T11:00:00.000Z" }),
  ], now);
  assert.deepEqual(result.sourcePerformance.map(({ label, sessions, conversions, conversionRate }) => ({ label, sessions, conversions, conversionRate })), [
    { label: "facebook / social · winter", sessions: 1, conversions: 1, conversionRate: 100 },
    { label: "twitch / social", sessions: 1, conversions: 0, conversionRate: 0 },
  ]);
});

test("aggregates ordered journeys and never returns session identifiers", () => {
  const result = buildAnalyticsInsights([
    event(),
    event({ page_path: "/games", created_at: "2026-12-27T10:01:00.000Z" }),
    event({ page_path: "/games", created_at: "2026-12-27T10:02:00.000Z" }),
    event({ event_type: "feedback_submit", created_at: "2026-12-27T10:03:00.000Z" }),
  ], now);
  assert.deepEqual(result.journeyBreakdown, [{ path: "/ → /games", sessions: 1, conversions: 1, conversionRate: 100 }]);
  assert.equal(JSON.stringify(result).includes("session-1"), false);
});

test("ignores sessions without page views and events outside the reporting window", () => {
  const result = buildAnalyticsInsights([
    event({ created_at: "2026-11-26T11:59:59.000Z" }),
    event({ session_id: "session-2", event_type: "affiliate_click" }),
  ], now);
  assert.equal(result.totalSessions, 0);
  assert.deepEqual(result.landingPageBreakdown, []);
});
