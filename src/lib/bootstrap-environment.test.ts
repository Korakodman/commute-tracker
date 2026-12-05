import { describe, expect, test } from "vitest";

import { parseBootstrapEnvironment } from "./bootstrap-environment";

const validEnvironment = {
  MONGODB_URL:
    "mongodb://127.0.0.1:27017/commute-tracker?replicaSet=rs0",
  BETTER_AUTH_SECRET: "test-only-secret",
  BETTER_AUTH_URL: "http://localhost:3000",
  NODE_ENV: "production" as const,
};

describe("parseBootstrapEnvironment", () => {
  test("ปฏิเสธ Production Test Database ก่อน Bootstrap Connection", () => {
    expect(() =>
      parseBootstrapEnvironment({
        ...validEnvironment,
        MONGODB_URL:
          "mongodb://127.0.0.1:27017/commute-tracker-test?replicaSet=rs0",
      })
    ).toThrow("test database");
  });

  test("Bootstrap ปฏิเสธ Test Database ในทุก Environment", () => {
    expect(() =>
      parseBootstrapEnvironment({
        ...validEnvironment,
        NODE_ENV: "development",
        MONGODB_URL:
          "mongodb://127.0.0.1:27017/commute-tracker-test?replicaSet=rs0",
      })
    ).toThrow("Bootstrap cannot run against the test database");
  });

  test("ปฏิเสธ Environment ที่ไม่ผ่าน Central Validation", () => {
    expect(() =>
      parseBootstrapEnvironment({
        ...validEnvironment,
        MONGODB_URL: "not-a-mongodb-url",
      })
    ).toThrow("MONGODB_URL");
  });
});
