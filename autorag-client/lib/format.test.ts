import { describe, expect, it } from "vitest";

import { formatExactTimestamp, pipelineDisplayName, relativeTime } from "@/lib/format";

const base = {
  id: "0192abcd-ef01-7000-8000-000000000000",
  current_version: 2,
};

describe("pipelineDisplayName", () => {
  it("prefers an explicit pipeline name", () => {
    expect(pipelineDisplayName({ ...base, name: "Support RAG" })).toBe("Support RAG · v2");
  });

  it("falls back to a short id when name is empty", () => {
    expect(pipelineDisplayName({ ...base, name: "" })).toBe("Pipeline 0192abcd · v2");
  });
});

describe("relativeTime", () => {
  const now = new Date("2026-06-20T12:00:00Z").getTime();

  it("renders seconds, minutes, hours, and days", () => {
    expect(relativeTime("2026-06-20T11:59:30Z", now)).toBe("30s ago");
    expect(relativeTime("2026-06-20T11:30:00Z", now)).toBe("30 min ago");
    expect(relativeTime("2026-06-20T09:00:00Z", now)).toBe("3 hrs ago");
    expect(relativeTime("2026-06-20T11:00:00Z", now)).toBe("1 hr ago");
    expect(relativeTime("2026-06-18T12:00:00Z", now)).toBe("2 days ago");
  });

  it("renders an em dash for missing or invalid input", () => {
    expect(relativeTime(null, now)).toBe("—");
    expect(relativeTime("not-a-date", now)).toBe("—");
  });
});

describe("formatExactTimestamp", () => {
  it("renders a full, unambiguous date and time", () => {
    // Locale-dependent formatting -- assert on real substrings rather than
    // a single exact string so this stays valid across CI locales/timezones.
    const out = formatExactTimestamp("2026-06-20T11:30:00Z");
    expect(out).toContain("2026");
    expect(out).toMatch(/Jun/);
  });

  it("renders an em dash for missing or invalid input", () => {
    expect(formatExactTimestamp(null)).toBe("—");
    expect(formatExactTimestamp("not-a-date")).toBe("—");
  });
});
