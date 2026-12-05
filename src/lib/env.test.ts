import { describe, expect, test } from "vitest";

import { parseServerEnvironment } from "./env";

const validEnvironment = {
  MONGODB_URL:
    "mongodb://127.0.0.1:27017/commute-tracker?replicaSet=rs0",
  BETTER_AUTH_SECRET: "test-only-secret",
  BETTER_AUTH_URL: "http://localhost:3000",
  NODE_ENV: "development" as const,
};

describe("parseServerEnvironment", () => {
  test("ยอมรับ Environment ที่ถูกต้อง", () => {
    expect(parseServerEnvironment(validEnvironment)).toEqual(
      validEnvironment
    );
  });

  test("ปฏิเสธ MONGODB_URL ที่หายไป", () => {
    const environment = { ...validEnvironment, MONGODB_URL: undefined };

    expect(() => parseServerEnvironment(environment)).toThrow(
      "MONGODB_URL"
    );
  });

  test("ปฏิเสธ MongoDB URL ที่ไม่ถูกต้อง", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        MONGODB_URL: "not-a-mongodb-url",
      })
    ).toThrow("MONGODB_URL");
  });

  test("ปฏิเสธค่า Empty และ Whitespace", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        MONGODB_URL: "   ",
      })
    ).toThrow("MONGODB_URL");

    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        BETTER_AUTH_SECRET: "  ",
      })
    ).toThrow("BETTER_AUTH_SECRET");
  });

  test("ปฏิเสธเมื่อไม่มี Better Auth Secret", () => {
    const environment = {
      ...validEnvironment,
      BETTER_AUTH_SECRET: undefined,
    };

    expect(() => parseServerEnvironment(environment)).toThrow(
      "BETTER_AUTH_SECRET"
    );
  });

  test("ปฏิเสธ BETTER_AUTH_URL ที่ไม่ใช่ URL", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        BETTER_AUTH_URL: "not-a-url",
      })
    ).toThrow("BETTER_AUTH_URL");
  });

  test("ยอมรับ MongoDB SRV URL", () => {
    expect(
      parseServerEnvironment({
        ...validEnvironment,
        MONGODB_URL:
          "mongodb+srv://cluster.example.com/commute-tracker?retryWrites=true",
      }).MONGODB_URL
    ).toContain("mongodb+srv://");
  });

  test("Production ปฏิเสธ Database Name ที่ URL encode", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        NODE_ENV: "production",
        MONGODB_URL:
          "mongodb://127.0.0.1:27017/commute%2Dtracker%2Dtest?replicaSet=rs0",
      })
    ).toThrow("test database");
  });

  test("ปฏิเสธเมื่อไม่มี NODE_ENV", () => {
    const environment = { ...validEnvironment, NODE_ENV: undefined };

    expect(() => parseServerEnvironment(environment)).toThrow("NODE_ENV");
  });

  test("Production ห้ามใช้ commute-tracker-test", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        NODE_ENV: "production",
        MONGODB_URL:
          "mongodb://127.0.0.1:27017/commute-tracker-test?replicaSet=rs0",
      })
    ).toThrow("test database");
  });

  test("Production ใช้ Database ปกติได้", () => {
    expect(
      parseServerEnvironment({
        ...validEnvironment,
        NODE_ENV: "production",
      }).NODE_ENV
    ).toBe("production");
  });

  test("Error ไม่เปิดเผย Credentials หรือ Connection String", () => {
    expect(() =>
      parseServerEnvironment({
        ...validEnvironment,
        MONGODB_URL:
          "mongodb://user:super-secret@/commute-tracker",
      })
    ).not.toThrow(/super-secret|mongodb:\/\//i);
  });
});

