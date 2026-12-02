/**
 * Sign-in for clari: Google accounts only (for now), with users and
 * sessions stored in MongoDB by Better Auth.
 *
 * The test login (email and password) exists only for automated tests on
 * a developer's machine. It is never switched on in production.
 */
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { database } from "../db/mongo";

/** True only when tests ask for it, and never in production. */
const testLoginAllowed = process.env.NODE_ENV !== "production" && process.env.CLARI_TEST_LOGIN === "true";

export const auth = betterAuth({
  database: mongodbAdapter(database), // a standalone server: no transactions
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      accessType: "offline", // a refresh token, so calendar access keeps working
    },
  },
  emailAndPassword: { enabled: testLoginAllowed },
});
