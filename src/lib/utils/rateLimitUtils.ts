import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { generateErrorLogMessage } from "./logUtils";
import { loggingHandler } from "./containers";

const redis = Redis.fromEnv();
const prefix = "rl-it";

export const rateLimit = {
  login: new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(5, "5 m"),
    prefix: `${prefix}-login`,
    analytics: true,
  }),
  signup: new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(3, "10 m"),
    prefix: `${prefix}-signup`,
    analytics: true,
  }),
  mutation: new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(20, "1 m"),
    prefix: `${prefix}-mutation`,
    analytics: true,
  }),
};

export async function checkRateLimit(rateLimit: Ratelimit, identifier: string) {
  try {
    const result = await rateLimit.limit(identifier);
    return result.success;
  } catch (error) {
    loggingHandler.error(
      generateErrorLogMessage("Rate limit service failed", error),
      { error, method: "isRateLimited", service: "middleware" }
    );
    return true;
  }
}
