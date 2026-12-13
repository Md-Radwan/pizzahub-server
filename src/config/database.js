import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client = null;
let database = null;
let connectionPromise = null;

export const connectDatabase = async () => {
  if (database) {
    return database;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured.");
  }

  client = new MongoClient(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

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
