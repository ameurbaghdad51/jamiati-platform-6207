import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { runableManagedAuth } from "@runablehq/managed-auth/server";
import { db } from "./database";

export const auth = betterAuth({
  basePath: "/api/auth",
  baseURL: process.env.WEBSITE_URL,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: request => {
    const allowed = process.env.WEBSITE_URL ? [new URL(process.env.WEBSITE_URL).origin] : [];
    if (request && process.env.NODE_ENV !== 'production') {
      const url = new URL(request.url);
      if (['localhost', '127.0.0.1'].includes(url.hostname)) allowed.push(url.origin);
    }
    return allowed;
  },
  plugins: [
    ...runableManagedAuth({
      applicationId: process.env.APPLICATION_ID!,
      issuer: process.env.VITE_RUNABLE_AUTH_ISSUER!,
    }),
  ],
});
