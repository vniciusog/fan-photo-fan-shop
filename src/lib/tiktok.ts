import { canTrack, onConsentChange, readChoice } from "@/lib/consent";

export const TIKTOK_PIXEL_ID = "DC3LOU3C77U6OQMIKROG";
type Pixel = unknown[][] & {
  page: () => void;
  grantConsent: () => void;
  revokeConsent: () => void;
  [key: string]: unknown;
};
let lastPath: string | undefined;
let active = false;

function pixel(): Pixel | undefined {
  return (window as unknown as { ttq?: Pixel }).ttq;
}

function loadPixel(): Pixel {
  const existing = pixel();
  if (existing) return existing;
  const queue = [] as unknown as Pixel;
  const methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
  const defer = (target: Pixel, method: string) => {
    target[method] = (...args: unknown[]) => target.push([method, ...args]);
  };
  queue['methods'] = methods;
  queue['setAndDefer'] = defer;
  methods.forEach((method) => defer(queue, method));
  const url = "https://analytics.tiktok.com/i18n/pixel/events.js";
  const instance = [] as unknown as Pixel;
  instance['_u'] = url;
  queue['_i'] = { [TIKTOK_PIXEL_ID]: instance };
  queue['_t'] = { [TIKTOK_PIXEL_ID]: Date.now() };
  queue['_o'] = { [TIKTOK_PIXEL_ID]: {} };
  queue['instance'] = () => {
    methods.forEach((method) => defer(instance, method));
    return instance;
  };
  Object.assign(window, { TiktokAnalyticsObject: "ttq", ttq: queue });
  const script = document.createElement("script");
  script.id = "tiktok-pixel";
  script.async = true;
  script.src = `${url}?sdkid=${TIKTOK_PIXEL_ID}&lib=ttq`;
  document.head.appendChild(script);
  return queue;
}

/** No blocked events are queued or replayed. Only route visits are sent. */
export function observeTikTokPage(path: string): () => void {
  let disposed = false;
  let revision = 0;
  const update = async () => {
    const current = ++revision;
    if (readChoice("advertising") === "denied") {
      if (active) pixel()?.revokeConsent();
      active = false;
      lastPath = undefined;
      return;
    }
    const allowed = await canTrack("advertising");
    if (disposed || current !== revision) return;
    if (!allowed) {
      if (active) pixel()?.revokeConsent();
      active = false;
      lastPath = undefined;
      return;
    }
    const ttq = loadPixel();
    if (!active) ttq.grantConsent();
    active = true;
    if (lastPath !== path) {
      ttq.page();
      lastPath = path;
    }
  };
  const unsubscribe = onConsentChange(() => { void update(); });
  void update();
  return () => { disposed = true; revision++; unsubscribe(); };
}