import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client = null;
let database = null;
let connectionPromise = null;

export const connectDatabase = async () => {
  if (database) {
    return database;
  }

  if (!env.MONGODB_URI) {
    if (env.NODE_ENV === "production") {
      throw new Error("MONGODB_URI is required in production.");
    }

    console.warn(
      "MongoDB URI is not configured. Database connection skipped."
    );

    return null;
  }

  if (!connectionPromise) {
    client = new MongoClient(env.MONGODB_URI);

    connectionPromise = client
      .connect()
      .then(async (connectedClient) => {
        const db = connectedClient.db(env.MONGODB_DB_NAME);

        await db.command({ ping: 1 });

        database = db;

        console.log(
          `MongoDB connected: ${env.MONGODB_DB_NAME}`
        );

        return database;
      })
      .catch(async (error) => {
        await client?.close().catch(() => {});

        client = null;
        database = null;
        connectionPromise = null;

        throw error;
      });
  }

  return connectionPromise;
};

export const getDatabase = () => {
  if (!database) {
    throw new Error("Database is not connected.");
  }

  return database;
};

export const closeDatabase = async () => {
  if (client) {
    await client.close();

    client = null;
    database = null;
    connectionPromise = null;

    console.log("MongoDB connection closed.");
  }
};
