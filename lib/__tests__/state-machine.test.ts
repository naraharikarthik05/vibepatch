import { describe, expect, it } from "vitest";
import {
  canTransition,
  canRetry,
  assertTransition,
  InvalidJobTransitionError,
  getAllowedTransitions,
  isTerminalStatus,
} from "@/lib/agent/state-machine";

describe("Job state machine", () => {
  it("allows queued → auditing for URL-only scans", () => {
    expect(canTransition("queued", "auditing")).toBe(true);
  });

  it("allows queued → cloning for repo-based jobs", () => {
    expect(canTransition("queued", "cloning")).toBe(true);
  });

  it("blocks completed → queued", () => {
    expect(canTransition("completed", "queued")).toBe(false);
    expect(() => assertTransition("completed", "queued")).toThrow(
      InvalidJobTransitionError
    );
  });

  it("blocks queued → completed (must pass through pipeline)", () => {
    expect(canTransition("queued", "completed")).toBe(false);
  });

  it("allows verifying → fixing for self-correction", () => {
    expect(canTransition("verifying", "fixing")).toBe(true);
  });

  it("allows failed → queued when retries remain", () => {
    expect(canRetry("failed", "queued", 1, 3)).toBe(true);
  });

  it("blocks failed → queued when max attempts exhausted", () => {
    expect(canRetry("failed", "queued", 3, 3)).toBe(false);
  });

  it("marks completed as terminal", () => {
    expect(isTerminalStatus("completed")).toBe(true);
    expect(getAllowedTransitions("completed")).toEqual([]);
  });

  it("follows full fix pipeline transitions", () => {
    const pipeline = [
      "queued",
      "cloning",
      "auditing",
      "planning",
      "fixing",
      "verifying",
      "pr_open",
      "completed",
    ] as const;

    for (let i = 0; i < pipeline.length - 1; i++) {
      expect(canTransition(pipeline[i], pipeline[i + 1])).toBe(true);
    }
  });
});
