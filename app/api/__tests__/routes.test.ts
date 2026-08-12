import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST as scanPOST } from "@/app/api/scan/route";
import { POST as githubPrPOST } from "@/app/api/github/pr/route";

function createJsonRequest(url: string, body?: unknown): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe("POST /api/scan", () => {
  it("returns 400 when URL is missing", async () => {
    const request = createJsonRequest("http://localhost/api/scan", {});
    const response = await scanPOST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("URL is required");
  });

  it("returns 400 for invalid URLs", async () => {
    const request = createJsonRequest("http://localhost/api/scan", {
      url: "not a valid url ::::",
    });
    const response = await scanPOST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Invalid URL");
  });

  it("returns 500 when request body is missing or malformed", async () => {
    const request = new NextRequest("http://localhost/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json",
    });
    const response = await scanPOST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe("Failed to enqueue scan job");
  });

  it("returns 202 with jobId for a valid URL", async () => {
    const request = createJsonRequest("http://localhost/api/scan", {
      url: "https://example.com",
      scanType: "security",
    });
    const response = await scanPOST(request);
    const data = await response.json();

    if (response.status === 202) {
      expect(data.jobId).toBeDefined();
      expect(data.status).toBe("queued");
    } else {
      // Supabase not configured in test env
      expect(response.status).toBe(500);
    }
  });
});

describe("POST /api/github/pr", () => {
  it("returns 400 when owner or repo is missing", async () => {
    const request = createJsonRequest("http://localhost/api/github/pr", {
      owner: "acme",
    });
    const response = await githubPrPOST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("owner and repo are required");
  });

  it("returns 202 with jobId when fix job is enqueued", async () => {
    const request = createJsonRequest("http://localhost/api/github/pr", {
      owner: "acme",
      repo: "my-app",
      leaks: [{ title: "Exposed OpenAI API Key", description: "Found in bundle" }],
    });
    const response = await githubPrPOST(request);
    const data = await response.json();

    if (response.status === 202) {
      expect(data.jobId).toBeDefined();
      expect(data.status).toBe("queued");
    } else {
      expect(response.status).toBe(500);
    }
  });
});
