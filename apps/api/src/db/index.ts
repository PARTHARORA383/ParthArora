import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { relations } from "./schema.js";

export async function createDb(connectionString: string) {
  const client = new Client({
    connectionString,
  });

  await client.connect();

  const db = drizzle({ client, relations });

  return { db, client };
}

export type Db = Awaited<ReturnType<typeof createDb>>["db"];
