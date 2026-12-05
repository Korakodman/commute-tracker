import { afterEach, describe, expect, test, vi } from "vitest";

const connect = vi.hoisted(() => vi.fn());

vi.mock("mongoose", () => ({
  default: {
    connection: { readyState: 0 },
    connect,
  },
}));

import { connectDB } from "./db";

afterEach(() => {
  connect.mockReset();
  vi.unstubAllEnvs();
});

describe("connectDB environment safety", () => {
  test("ปฏิเสธ Production Test Database ก่อนเชื่อมต่อ", async () => {
    vi.stubEnv(
      "MONGODB_URL",
      "mongodb://127.0.0.1:27017/commute-tracker-test?replicaSet=rs0"
    );
    vi.stubEnv("BETTER_AUTH_SECRET", "test-only-secret");
    vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000");
    vi.stubEnv("NODE_ENV", "production");

    await expect(connectDB()).rejects.toThrow("test database");
    expect(connect).not.toHaveBeenCalled();
  });
});
