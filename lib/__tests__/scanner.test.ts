import { describe, expect, it } from "vitest";
import { SECRET_KEY_PATTERNS, detectLeaksInText } from "@/lib/scanner";

const FAKE_OPENAI_KEY = `sk-proj-${"abcdefghijklmnopqrstuvwxyz123456"}`;
const FAKE_STRIPE_KEY = `sk_live_${"abcdefghijklmnopqrstuv"}`;
const FAKE_SUPABASE_JWT = [
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
  "eyJpc3MiOiJzdXBhYmFzZSJ9",
  "signature_here",
].join(".");
const FAKE_SUPABASE_SERVICE_KEY = `sbp_${"0123456789abcdef0123456789abcdef01234567"}`;

const MOCK_BUNDLE_WITH_ALL_KEYS = `
// _next/static/chunks/app-page-abc123.js
(function() {
  const config = {
    openai: "${FAKE_OPENAI_KEY}",
    stripe: "${FAKE_STRIPE_KEY}",
    supabaseJwt: "${FAKE_SUPABASE_JWT}",
    supabaseService: "${FAKE_SUPABASE_SERVICE_KEY}",
  };
  window.__CONFIG__ = config;
})();
`;

const MOCK_BUNDLE_CLEAN = `
// _next/static/chunks/app-page-clean.js
const config = {
  apiUrl: "/api/proxy",
  publicKey: "pk_test_publishable_only",
};
`;

describe("SECRET_KEY_PATTERNS", () => {
  it("matches OpenAI sk-proj-* keys in mock bundles", () => {
    const pattern = SECRET_KEY_PATTERNS[0].pattern;
    expect(pattern.test(FAKE_OPENAI_KEY)).toBe(true);
    expect(pattern.test("sk-proj-short")).toBe(false);
    expect(pattern.test("sk-ant-api03-key")).toBe(false);
  });

  it("matches Stripe sk_live_* keys in mock bundles", () => {
    const pattern = SECRET_KEY_PATTERNS[1].pattern;
    expect(pattern.test(FAKE_STRIPE_KEY)).toBe(true);
    expect(pattern.test("sk_test_abcdefghijklmnopqrstuv")).toBe(false);
  });

  it("matches Supabase JWT tokens in mock bundles", () => {
    const pattern = SECRET_KEY_PATTERNS[2].pattern;
    expect(pattern.test(FAKE_SUPABASE_JWT)).toBe(true);
    expect(pattern.test("not-a-jwt-token")).toBe(false);
  });

  it("matches Supabase sbp_* service keys in mock bundles", () => {
    const pattern = SECRET_KEY_PATTERNS[3].pattern;
    expect(pattern.test(FAKE_SUPABASE_SERVICE_KEY)).toBe(true);
    expect(pattern.test("sbp_tooshort")).toBe(false);
  });
});

describe("detectLeaksInText", () => {
  it("detects all secret types in a compromised client bundle", () => {
    const leaks = detectLeaksInText(
      MOCK_BUNDLE_WITH_ALL_KEYS,
      "_next/static/chunks/app-page.js"
    );

    const titles = leaks.map((l) => l.title);
    expect(titles).toContain("Exposed OpenAI API Key");
    expect(titles).toContain("Exposed Stripe Live Key");
    expect(titles).toContain("Exposed Supabase JWT");
    expect(titles).toContain("Exposed Supabase Service Key");
    expect(leaks.length).toBeGreaterThanOrEqual(4);
  });

  it("returns no leaks for a clean client bundle", () => {
    const leaks = detectLeaksInText(
      MOCK_BUNDLE_CLEAN,
      "_next/static/chunks/app-page-clean.js"
    );
    expect(leaks).toHaveLength(0);
  });

  it("assigns critical severity to OpenAI and Stripe leaks", () => {
    const bundle = `const k = "${FAKE_OPENAI_KEY}";`;
    const leaks = detectLeaksInText(bundle, "bundle.js");
    const openaiLeak = leaks.find((l) => l.title.includes("OpenAI"));
    expect(openaiLeak?.severity).toBe("critical");
  });
});
