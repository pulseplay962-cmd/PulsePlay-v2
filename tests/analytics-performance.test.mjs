import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalyticsPerformance } from "../src/services/analyticsPerformance.js";

const now = new Date("2026-12-27T12:00:00.000Z");
const event = (event_type, session_id, created_at) => ({ event_type, session_id, created_at });

test("compares current and previous 7-day and 30-day windows", () => {
  const events = [
    event("page_view", "current-a", "2026-12-27T10:00:00.000Z"),
    event("page_view", "current-b", "2026-12-26T10:00:00.000Z"),
    event("page_view", "previous-a", "2026-12-20T10:00:00.000Z"),
    event("page_view", "previous-b", "2026-12-19T10:00:00.000Z"),
    event("affiliate_click", "current-a", "2026-12-27T10:01:00.000Z"),
    event("community_signup", "current-b", "2026-12-26T10:01:00.000Z"),
    event("feedback_submit", "previous-a", "2026-12-20T10:01:00.000Z"),
    event("feedback_submit", "older-previous", "2026-11-20T10:01:00.000Z"),
  ];
  const result = buildAnalyticsPerformance(events, now);
  assert.equal(result.current7.sessions, 2);
  assert.equal(result.previous7.sessions, 2);
  assert.equal(result.current7.conversions, 2);
  assert.equal(result.previous7.conversions, 1);
  assert.equal(result.comparisons.conversions7.changePercent, 100);
  assert.equal(result.current30.affiliateClicks, 1);
  assert.equal(result.current30.communitySignups, 1);
  assert.equal(result.previous30.feedbackSubmissions, 1);
});

test("reports no percentage change when there is no previous baseline", () => {
  const result = buildAnalyticsPerformance([
    event("page_view", "new-session", "2026-12-27T10:00:00.000Z"),
  ], now);
  assert.equal(result.comparisons.sessions7.changePercent, null);
  assert.equal(result.alerts.length, 0);
});

test("flags a material traffic or conversion decline", () => {
  const events = [
    ...Array.from({ length: 10 }, (_, index) => event("page_view", `old-${index}`, "2026-12-20T10:00:00.000Z")),
    event("page_view", "new", "2026-12-27T10:00:00.000Z"),
  ];
  const result = buildAnalyticsPerformance(events, now);
  assert.equal(result.alerts.some((alert) => alert.label === "Sessions" && alert.severity === "warning"), true);
});

test("counts sessions from page views only and ignores invalid timestamps", () => {
  const result = buildAnalyticsPerformance([
    event("community_signup", "orphan", "2026-12-27T10:00:00.000Z"),
    event("page_view", "valid", "not-a-date"),
  ], now);
  assert.equal(result.current7.sessions, 0);
  assert.equal(result.current7.conversions, 1);
});
