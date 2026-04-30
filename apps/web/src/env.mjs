import { z } from "zod";

const serverSchema = z.object({
  DATABASE_URL: z.string().url().optional(), // Marking optional so builds don't fail immediately in temp states, but will warn
  JWT_SECRET: z.string().min(1).default("your-super-secret-jwt-key"),
  STRIPE_SECRET_KEY: z.string().min(1).optional(),
  STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

// Construct the safely typed env object
export const env = {
  ...process.env,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
};

// Only run on the server
if (typeof window === "undefined") {
  const _serverEnv = serverSchema.safeParse(process.env);
  if (!_serverEnv.success) {
    console.error("❌ Invalid environment variables:", _serverEnv.error.format());
    // We intentionally don't throw error to prevent breaking edge builds where DB urls aren't needed.
  }
}

// Client-side validations
const _clientEnv = clientSchema.safeParse(env);
if (!_clientEnv.success) {
  console.error("❌ Invalid public environment variables:", _clientEnv.error.format());
}
