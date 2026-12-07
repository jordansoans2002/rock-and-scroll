import type { FastifyServerOptions } from "fastify";

// TRUST_PROXY: unset/"false" = don't trust proxy headers (default), "true" = trust all,
// a number = trust that many proxy hops (e.g. 2 for CloudFront -> nginx), anything else = IP/CIDR list.
function parseTrustProxy(value: string | undefined): FastifyServerOptions["trustProxy"] {
  if (value === undefined || value === "" || value === "false") return false;
  if (value === "true") return true;
  if (/^\d+$/.test(value)) return Number(value);
  return value.split(",").map((v) => v.trim());
}

const config = {
  port: process.env.PORT ? Number(process.env.PORT) : 3001,
  maxRequests: process.env.MAX_REQUESTS ? Number(process.env.MAX_REQUESTS) : 200,
  timeWindow: process.env.TIME_WINDOW ? Number(process.env.TIME_WINDOW) : "15 minutes",
  bodyLimit: process.env.BODY_LIMIT ? Number(process.env.BODY_LIMIT) : 1_000_000, // 1 MB is plenty for lyrics JSON
  corsOrigins: process.env.CORS_ORIGINS?.split(",") ?? ["http://localhost:5173"],
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
};

export default config;
