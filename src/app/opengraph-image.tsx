import { ImageResponse } from "next/og";

import { getRouteByKey } from "@/content/routes";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

const home = getRouteByKey("home");

/*
 * The card is the link preview for every page, so it has to say what the site
 * now says. It reads the English home title and description instead of keeping
 * its own copy, so the preview cannot drift from the metadata again. The search
 * suffix after the pipe stays off the card.
 */
const headline = home.title.split("|")[0].trim();
const description = home.description;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background:
            "radial-gradient(circle at top left, rgba(255,221,182,0.65), transparent 28%), linear-gradient(180deg, #fbf9f5, #f5f3ef)",
          color: "#151515",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px",
          width: "100%",
        }}
      >
        <div
          style={{
            color: "#a98c69",
            fontFamily: "sans-serif",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 5,
            textTransform: "uppercase",
          }}
        >
          CELTA · IELTS Academic 8.5
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 900,
          }}
        >
          <div
            style={{
              fontFamily: "Georgia, serif",
              fontSize: 72,
              lineHeight: 1.08,
            }}
          >
            {headline}
          </div>
          <div
            style={{
              color: "#4f6073",
              display: "flex",
              fontFamily: "sans-serif",
              fontSize: 28,
              lineHeight: 1.5,
            }}
          >
            {description}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
