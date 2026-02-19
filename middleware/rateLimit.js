import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 min
  max: 60, // max requests per window
  message: { error: "Too many requests, try again later." },
});
