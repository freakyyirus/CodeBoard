import { defineConfig } from "prisma/config";
import * as dotenv from 'dotenv';
import path from 'path';

// Explicitly load .env from the current directory
dotenv.config({ path: path.resolve(__dirname, '.env') });

console.log("Loading Prisma Config...");
console.log("DATABASE_URL present:", !!process.env.DATABASE_URL);

if (!process.env.DATABASE_URL) {
  console.error("CRITICAL ERROR: DATABASE_URL is not set in environment variables!");
  console.error("Current Directory:", __dirname);
  console.error("Looking for .env at:", path.resolve(__dirname, '.env'));
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
