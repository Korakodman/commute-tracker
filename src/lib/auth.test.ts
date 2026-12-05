import { afterEach, describe, expect, test, vi } from "vitest";

const MongoClientMock = vi.hoisted(() => {
  class MockMongoClient {
    db = vi.fn(() => ({}));
  }

  return vi.fn(MockMongoClient);
});

vi.mock("mongodb", () => ({ MongoClient: MongoClientMock }));
vi.mock("@better-auth/mongo-adapter", () => ({
  mongodbAdapter: vi.fn(() => ({})),
}));
vi.mock("better-auth", () => ({
  betterAuth: vi.fn(() => ({})),
}));

afterEach(() => {
  vi.resetModules();
  MongoClientMock.mockClear();
  vi.unstubAllEnvs();
});

describe("getAuthMongoClient environment safety", () => {
  test("ปฏิเสธ Production Test Database ก่อนสร้าง Client ใหม่", async () => {
    vi.stubEnv("MONGODB_URL", "mongodb://127.0.0.1:27017/commute-tracker");
    vi.stubEnv("BETTER_AUTH_SECRET", "test-only-secret");
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
    vi.stubEnv("NODE_ENV", "development");

    const { getAuthMongoClient } = await import("./auth");
    const initialClientCount = MongoClientMock.mock.calls.length;

    expect(() =>
      getAuthMongoClient({
        MONGODB_URL: "not-a-mongodb-url",
        BETTER_AUTH_SECRET: "test-only-secret",
        BETTER_AUTH_URL: "http://localhost:3000",
        NODE_ENV: "development",
      })
    ).toThrow("MONGODB_URL");

    expect(() =>
      getAuthMongoClient({
        MONGODB_URL:
          "mongodb://127.0.0.1:27017/commute-tracker-test?replicaSet=rs0",
        BETTER_AUTH_SECRET: "test-only-secret",
        BETTER_AUTH_URL: "http://localhost:3000",
        NODE_ENV: "production",
      })
    ).toThrow("test database");
    expect(MongoClientMock).toHaveBeenCalledTimes(initialClientCount);
  });
});
