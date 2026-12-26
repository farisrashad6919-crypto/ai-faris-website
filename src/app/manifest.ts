import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

/*
 * The manifest is its own route. Next does not derive its icons from
 * icon.tsx, so the 192 and 512 files live in public/icons and are listed here.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.brandName,
    short_name: "Faris Rashad",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf9f5",
    theme_color: "#1b1c1a",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
