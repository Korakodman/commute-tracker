import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { MongoClient } from "mongodb";
import { parseServerEnvironment, type ServerEnvironment } from "@/lib/env";

const globalForAuth = globalThis as typeof globalThis & {
  __commuteAuthMongoClient?: MongoClient;
};

export function getAuthMongoClient(
  environment: ServerEnvironment = parseServerEnvironment()
): MongoClient {
  if (!globalForAuth.__commuteAuthMongoClient) {
    globalForAuth.__commuteAuthMongoClient = new MongoClient(
      environment.MONGODB_URL
    );
  }

  return globalForAuth.__commuteAuthMongoClient;
}

export function createAuthInstance({
  disableSignUp = true,
  client,
}: {
  disableSignUp?: boolean;
  client?: MongoClient;
} = {}) {
  const environment = parseServerEnvironment();
  const authClient = client ?? getAuthMongoClient(environment);

  const options: BetterAuthOptions = {
    appName: "Commute Tracker",
    baseURL: environment.BETTER_AUTH_URL,
    secret: environment.BETTER_AUTH_SECRET,
    trustedOrigins: [environment.BETTER_AUTH_URL],
    database: mongodbAdapter(authClient.db(), { client: authClient }),
    emailAndPassword: {
      enabled: true,
      disableSignUp,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      requireEmailVerification: false,
    },
    session: {
      expiresIn: 60 * 60 * 12,
      updateAge: 60 * 60,
      storeSessionInDatabase: true,
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/sign-in/email": {
          window: 60,
          max: 5,
        },
      },
    },
  };

  return betterAuth(options);
}

export const auth = createAuthInstance();

