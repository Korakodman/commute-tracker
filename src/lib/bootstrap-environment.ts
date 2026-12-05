import {
  isTestDatabaseURL,
  parseServerEnvironment,
  type EnvironmentInput,
  type ServerEnvironment,
} from "./env";

export function parseBootstrapEnvironment(
  input: EnvironmentInput = process.env
): ServerEnvironment {
  const environment = parseServerEnvironment(input);

  if (isTestDatabaseURL(environment.MONGODB_URL)) {
    throw new Error("Bootstrap cannot run against the test database");
  }

  return environment;
}
