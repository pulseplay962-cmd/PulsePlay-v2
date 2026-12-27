import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  getDeviceCategory,
  hasCampaignMetadata,
  parseStoredCampaignMetadata,
  readCampaignParams,
} from "../src/services/analyticsMetadata.js";

const analyticsSource = readFileSync(
  new URL("../src/services/analytics.ts", import.meta.url),
  "utf8",
);
const layoutSource = readFileSync(
  new URL("../src/layout/MainLayout.tsx", import.meta.url),
  "utf8",
);

test("captures only supported UTM values and trims control characters", () => {
  const metadata = readCampaignParams(
    "?utm_source=facebook%00&other=ignored&utm_campaign=december%20push",
  );

  assert.equal(metadata.utm_source, "facebook");
  assert.equal(metadata.utm_campaign, "december push");
  assert.equal(metadata.utm_medium, null);
  assert.equal(hasCampaignMetadata(metadata), true);
});

test("limits campaign values to 200 characters", () => {
  const metadata = readCampaignParams(`?utm_content=${"x".repeat(250)}`);
  assert.equal(metadata.utm_content.length, 200);
});

test("parses stored first-touch metadata safely", () => {
  const metadata = parseStoredCampaignMetadata(
    JSON.stringify({ utm_source: "facebook", utm_campaign: "winter", ignored: "value" }),
  );
  assert.equal(metadata.utm_source, "facebook");
  assert.equal(metadata.utm_campaign, "winter");
  assert.equal(metadata.utm_medium, null);
  assert.equal(parseStoredCampaignMetadata("{bad json"), null);
  assert.equal(parseStoredCampaignMetadata(null), null);
});

test("classifies devices coarsely without collecting a device fingerprint", () => {
  assert.equal(getDeviceCategory("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile"), "mobile");
  assert.equal(getDeviceCategory("Mozilla/5.0 (iPad; CPU OS 17_0)"), "tablet");
  assert.equal(getDeviceCategory("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "desktop");
  assert.equal(getDeviceCategory(""), "unknown");
});

test("analytics persists first-touch campaign and device category metadata", () => {
  assert.match(analyticsSource, /getCampaignMetadata\(\)/);
  assert.match(analyticsSource, /device_category:\s*getDeviceCategory/);
  assert.match(analyticsSource, /utm_source/);
  assert.match(analyticsSource, /CAMPAIGN_SESSION_KEY/);
});

test("page-view tracking suppresses only immediate same-path duplicates", () => {
  assert.match(analyticsSource, /PAGE_VIEW_DEDUPE_MS\s*=\s*1500/);
  assert.match(analyticsSource, /lastPageView\?\.path === path/);
});

test("client error tracking does not store raw error messages", () => {
  assert.match(layoutSource, /trackClientError\("window_error"/);
  assert.match(layoutSource, /trackClientError\("unhandled_rejection"/);
  assert.match(analyticsSource, /CLIENT_ERROR_DEDUPE_MS\s*=\s*10000/);
  assert.doesNotMatch(layoutSource, /event\.message/);
});

test("public analytics writes use INSERT without requiring public SELECT access", () => {
  assert.match(analyticsSource, /\.from\("analytics_events"\)\s*\.insert\(payload\)/);
  assert.doesNotMatch(analyticsSource, /\.upsert\(payload/);
  assert.match(analyticsSource, /error\?\.code === "23505"/);
});
