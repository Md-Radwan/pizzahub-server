import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import {
  APIError,
  createAuthMiddleware,
} from "better-auth/api";

import { env } from "../config/env.js";
import {
  getDatabase,
  getMongoClient,
} from "../config/database.js";

// Validate Better Auth secret
if (
  !env.BETTER_AUTH_SECRET ||
  env.BETTER_AUTH_SECRET.length < 32
) {
  throw new Error(
    "BETTER_AUTH_SECRET must contain at least 32 characters."
  );
}

// Shared MongoDB instances
const db = getDatabase();
const client = getMongoClient();

// Allowed frontend origins
const trustedOrigins = env.CLIENT_URL
  .split(",")
  .map((origin) => origin.trim());

// Configure Google only when credentials exist
const socialProviders = {};

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  appName: "PizzaHub",

  baseURL: env.BETTER_AUTH_URL,

  secret: env.BETTER_AUTH_SECRET,

  trustedOrigins,

  // MongoDB configuration
  database: mongodbAdapter(db, {
    client,
  }),

  // Email and Password Authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    autoSignIn: true,
  },

  // Google Authentication
  socialProviders,

  // User information and additional fields
  user: {
    additionalFields: {
      role: {
        type: ["customer", "vendor"],
        required: false,
        defaultValue: "customer",
        input: true,
      },

      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },

      businessName: {
        type: "string",
        required: false,
        input: false,
      },

      subscriptionPlan: {
        type: ["free", "premium"],
        required: false,
        defaultValue: "free",
        input: false,
      },
    },
  },

  // Password validation
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = ctx.body?.password;

        const hasUppercase =
          typeof password === "string" &&
          /[A-Z]/.test(password);

        const hasLowercase =
          typeof password === "string" &&
          /[a-z]/.test(password);

        if (
          typeof password !== "string" ||
          password.length < 6 ||
          !hasUppercase ||
          !hasLowercase
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must contain at least 6 characters, including one uppercase and one lowercase letter.",
          });
        }
      }
    }),
  },

  // JWT Plugin
  plugins: [
    jwt(),
  ],
});
