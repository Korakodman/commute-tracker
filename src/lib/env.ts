import { z } from "zod";

const TEST_DATABASE_NAME = "commute-tracker-test";

const serverEnvironmentSchema = z.object({
  MONGODB_URL: z
    .string()
    .trim()
    .min(1)
    .refine((value) => {
      try {
        const url = new URL(value);
        const databaseName = decodeURIComponent(
          url.pathname.replace(/^\//, "")
        );

        return (
          (url.protocol === "mongodb:" || url.protocol === "mongodb+srv:") &&
          Boolean(url.hostname) &&
          Boolean(databaseName)
        );
      } catch {
        return false;
      }
    }, "MONGODB_URL must be a valid MongoDB URL with a database name"),
  BETTER_AUTH_SECRET: z.string().trim().min(1),
  BETTER_AUTH_URL: z.string().trim().url(),
  NODE_ENV: z.enum(["development", "test", "production"]),
});

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;
export type EnvironmentInput = Readonly<
  Partial<Record<keyof ServerEnvironment, string | undefined>>
>;

function getDatabaseName(mongodbURL: string): string {
  const url = new URL(mongodbURL);
  return decodeURIComponent(url.pathname.replace(/^\//, ""));
}

export function isTestDatabaseURL(mongodbURL: string): boolean {
  return getDatabaseName(mongodbURL) === TEST_DATABASE_NAME;
}

export function parseServerEnvironment(
  input: EnvironmentInput = process.env
): ServerEnvironment {
  const result = serverEnvironmentSchema.safeParse({
    MONGODB_URL: input.MONGODB_URL,
    BETTER_AUTH_SECRET: input.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: input.BETTER_AUTH_URL,
    NODE_ENV: input.NODE_ENV,
  });

  if (!result.success) {
    const fields = result.error.issues
      .map((issue) => issue.path.join("."))
      .filter(Boolean)
      .join(", ");

    throw new Error(
      `Invalid environment configuration${fields ? `: ${fields}` : ""}`
    );
  }

  if (
    result.data.NODE_ENV === "production" &&
    isTestDatabaseURL(result.data.MONGODB_URL)
  ) {
    throw new Error(
      "Production environment cannot use the test database"
    );
  }

  return result.data;
}

