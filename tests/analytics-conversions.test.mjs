import test from "node:test";
import assert from "node:assert/strict";

import { buildConversionBreakdowns } from "../src/services/analyticsConversions.js";

const now = new Date("2026-12-27T12:00:00.000Z");

function event(overrides = {}) {
  return {
    event_type: "affiliate_click",
    session_id: "session-1",
    created_at: "2026-12-27T10:00:00.000Z",
    referrer: null,
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    ...overrides,
  };
}

test("counts only supported conversion actions within the last 30 days", () => {
  const result = buildConversionBreakdowns([
    event(),
    event({ event_type: "community_signup", session_id: "session-2" }),
    event({ event_type: "feedback_submit", session_id: "session-1" }),
    event({ event_type: "page_view" }),
    event({ event_type: "client_error" }),
    event({ created_at: "2026-11-26T11:59:59.000Z" }),
  ], now);

  assert.deepEqual(result.conversionBreakdown, [
    { label: "Community Signups", events: 1, sessions: 1 },
    { label: "Feedback Submissions", events: 1, sessions: 1 },
    { label: "Product / Affiliate Clicks", events: 1, sessions: 1 },
  ]);
});

test("groups campaign conversions by first-touch source, medium, and campaign", () => {
  const result = buildConversionBreakdowns([
    event({ utm_source: "facebook", utm_medium: "social", utm_campaign: "winter-launch" }),
    event({ event_type: "community_signup", session_id: "session-2", utm_source: "facebook", utm_medium: "social", utm_campaign: "winter-launch" }),
    event({ event_type: "feedback_submit", session_id: "session-3", utm_source: "twitch", utm_medium: "social" }),
  ], now);

  assert.deepEqual(result.campaignConversionBreakdown, [
    { label: "facebook / social · winter-launch", events: 2, sessions: 2 },
    { label: "twitch / social", events: 1, sessions: 1 },
  ]);
});

test("uses referrer hostname or direct / unknown when campaign tags are absent", () => {
  const result = buildConversionBreakdowns([
    event({ referrer: "https://www.example.com/some-page" }),
    event({ event_type: "feedback_submit", session_id: "session-2" }),
    event({ event_type: "community_signup", session_id: "session-3", referrer: "https://pulseplay.online/games" }),
  ], now);

  assert.deepEqual(result.campaignConversionBreakdown, [
    { label: "Direct / unknown", events: 2, sessions: 2 },
    { label: "example.com", events: 1, sessions: 1 },
  ]);
});

test("does not include personal form fields in conversion output", () => {
  const result = buildConversionBreakdowns([
    event({
      event_type: "community_signup",
      name: "Example Player",
      email: "player@example.com",
      discord: "example#1234",
    }),
  ], now);

  assert.deepEqual(result.conversionBreakdown, [
    { label: "Community Signups", events: 1, sessions: 1 },
  ]);
  assert.equal(JSON.stringify(result).includes("player@example.com"), false);
});
