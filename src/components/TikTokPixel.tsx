import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { observeTikTokPage } from "@/lib/tiktok";

export function TikTokPixel() {
  const pathname = useLocation({ select: (location) => location.pathname });
  useEffect(() => observeTikTokPage(pathname), [pathname]);
  return null;
}