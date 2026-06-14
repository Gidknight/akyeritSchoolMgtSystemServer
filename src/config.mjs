import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

function loadEnvFile(root) {
  const envPath = path.join(root, ".env");
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [rawKey, ...rawValue] = trimmed.split("=");
    const key = rawKey.trim();
    const value = rawValue.join("=").trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

export function loadConfig(root) {
  loadEnvFile(root);
  const configuredDataFile = process.env.DATA_FILE || path.join(root, "data", "schoolcore.local.json");
  const dataFile = path.isAbsolute(configuredDataFile)
    ? configuredDataFile
    : path.resolve(root, configuredDataFile);

  return {
    root,
    appName: process.env.APP_NAME || "SchoolCore",
    nodeEnv: process.env.NODE_ENV || "development",
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT || 4173),
    storageDriver: process.env.STORAGE_DRIVER || "json",
    databaseUrl: process.env.DATABASE_URL || "",
    databaseSsl: process.env.DATABASE_SSL === "true",
    runMigrations: process.env.RUN_MIGRATIONS === "true",
    runSeed: process.env.RUN_SEED === "true",
    dataFile,
    jwtSecret: process.env.JWT_SECRET || "local-development-secret-change-me",
    sessionTtlSeconds: Number(process.env.SESSION_TTL_SECONDS || 28800),
    paymentProviders: {
      paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || "",
      flutterwavePublicKey: process.env.FLUTTERWAVE_PUBLIC_KEY || "",
      stripePublicKey: process.env.STRIPE_PUBLIC_KEY || ""
    }
  };
}
