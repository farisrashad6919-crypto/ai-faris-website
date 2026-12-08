import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      {
        source: "/:locale(en|ar|tr|es|it|de|fr|uk)/programs/esl-teacher-training",
        destination: "/:locale/programs",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
