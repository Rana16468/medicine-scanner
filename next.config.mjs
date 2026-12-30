/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    // The old per-category pages now live on one page.
    return [
      ["/allopathic", "allopathic"], ["/ayurvedic", "ayurvedic"], ["/herbal", "herbal"],
      ["/homeopathicbiochemic", "homeopathic"], ["/unani", "unani"], ["/diagnostic", "diagnostic"],
    ].map(([source, type]) => ({ source, destination: `/medicines?type=${type}`, permanent: false }));
  },
  async headers() {
    const noIndex = ["/admin/:path*", "/prescription/:path*", "/doctor_login"]
      .map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }));
    return [...noIndex, {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=()" },
      ],
    }];
  },
};
export default nextConfig;
