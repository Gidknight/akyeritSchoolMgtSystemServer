import { JsonStore } from "./json-store.mjs";
import { PostgresStore } from "./postgres-store.mjs";

export async function createStore(config) {
  const driver = config.storageDriver.toLowerCase();
  if (driver === "postgres" || driver === "postgresql") {
    return new PostgresStore(config).connect();
  }
  if (driver === "json") {
    return new JsonStore(config).connect();
  }
  throw new Error(`Unsupported STORAGE_DRIVER: ${config.storageDriver}`);
}
