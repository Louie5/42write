import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: undefined,
      account: undefined,
      verification: undefined,
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  anonymous: {
    enabled: true,
  },
  trustedOrigins: [
    "http://localhost:3000",
    "https://42write.vercel.app",
  ],
});

export type Session = typeof auth.$Infer.Session.session;
export type User = typeof auth.$Infer.Session.user;
