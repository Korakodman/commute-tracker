import mongoose from "mongoose";
import { parseServerEnvironment } from "@/lib/env";

export async function connectDB() {
  const { MONGODB_URL } = parseServerEnvironment();

  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(MONGODB_URL);
}
