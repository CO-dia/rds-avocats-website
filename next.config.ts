import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Serveur autonome (.next/standalone) pour l'image Docker déployée sur Coolify.
  output: "standalone",
};

export default withNextIntl(nextConfig);
