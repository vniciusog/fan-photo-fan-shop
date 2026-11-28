import { beforeEach, describe, expect, it, vi } from "vitest";

const permission = vi.hoisted(() => ({ allowed: true, choice: null as string | null, changed: () => {} }));
vi.mock("@/lib/consent", () => ({
  canTrack: async () => permission.allowed,
  readChoice: () => permission.choice,
  onConsentChange: (callback: () => void) => { permission.changed = callback; return () => {}; },
}));

describe("TikTok base pixel", () => {
  beforeEach(() => {
    vi.resetModules();
    delete (window as unknown as { ttq?: unknown }).ttq;
    document.getElementById("tiktok-pixel")?.remove();
    permission.allowed = true;
    permission.choice = null;
  });
  it("loads the supplied pixel once and emits only page visits", async () => {
    const { observeTikTokPage } = await import("@/lib/tiktok");
    const stop = observeTikTokPage("/");
    await vi.waitFor(() => expect(document.getElementById("tiktok-pixel")).not.toBeNull());
    stop();
    observeTikTokPage("/");
    await Promise.resolve();
    const queue = (window as unknown as { ttq: unknown[][] }).ttq;
    expect(document.querySelectorAll("#tiktok-pixel")).toHaveLength(1);
    expect(document.getElementById("tiktok-pixel")?.getAttribute("src")).toContain("sdkid=DC3LOU3C77U6OQMIKROG");
    expect(queue.filter((item) => item[0] === "page")).toHaveLength(1);
    expect(queue.some((item) => item[0] === "track" || item[0] === "identify")).toBe(false);
  });
  it("does not load or queue events without advertising permission", async () => {
    permission.allowed = false;
    const { observeTikTokPage } = await import("@/lib/tiktok");
    observeTikTokPage("/checkout");
    await Promise.resolve();
    expect(document.getElementById("tiktok-pixel")).toBeNull();
    expect((window as unknown as { ttq?: unknown }).ttq).toBeUndefined();
  });
  it("withdraws immediately and does not send later visits", async () => {
    const { observeTikTokPage } = await import("@/lib/tiktok");
    observeTikTokPage("/");
    await vi.waitFor(() => expect(document.getElementById("tiktok-pixel")).not.toBeNull());
    permission.choice = "denied";
    permission.allowed = false;
    permission.changed();
    observeTikTokPage("/checkout");
    await Promise.resolve();
    const queue = (window as unknown as { ttq: unknown[][] }).ttq;
    expect(queue.some((item) => item[0] === "revokeConsent")).toBe(true);
    expect(queue.filter((item) => item[0] === "page")).toHaveLength(1);
  });
});