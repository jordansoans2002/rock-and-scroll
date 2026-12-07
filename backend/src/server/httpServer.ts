import Fastify from "fastify";
import routes from "../routes";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import cors from "@fastify/cors";
import config from "../config";

export async function createServer() {
  const app = Fastify({ 
    logger: true,
    bodyLimit: config.bodyLimit,
    // needed behind nginx/CloudFront so rate limiting sees the client IP instead of 127.0.0.1
    trustProxy: config.trustProxy,
  });

  // Security headers
  await app.register(helmet);

  await app.register(cors, {
    origin: config.corsOrigins,
    methods: ["GET", "POST"],
    // let the browser read the download filename on cross-origin requests
    exposedHeaders: ["Content-Disposition"],
  })

  await app.register(rateLimit, {
    max: config.maxRequests,
    timeWindow: config.timeWindow
  })

  // Register routes
  app.register(routes, { prefix: "/api/v1" });

  return app;
}