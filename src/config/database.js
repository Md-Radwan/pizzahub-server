import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client = null;
let database = null;
let connectionPromise = null;

// Create reusable MongoDB handles.
// Better Auth can use these handles after the connection is established.
if (env.MONGODB_URI) {
  client = new MongoClient(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  database = client.db(env.MONGODB_DB_NAME);
}

// Connect to MongoDB
export const connectDatabase = async () => {
  if (!client || !database) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    await client.connect();

    await database.command({ ping: 1 });

    console.log(
      `MongoDB connected: ${env.MONGODB_DB_NAME}`
    );

    return database;
  })().catch(async (error) => {
    await client?.close().catch(() => {});

    connectionPromise = null;
    throw error;
  });

  return connectionPromise;
};

// Get MongoDB database instance
export const getDatabase = () => {
  if (!database) {
    throw new Error("MongoDB database is not initialized.");
  }

  return database;
};

// Get shared MongoDB client
export const getMongoClient = () => {
  if (!client) {
    throw new Error("MongoDB client is not initialized.");
  }

  return client;
};

// Close database connection
export const closeDatabase = async () => {
  if (client) {
    await client.close();

    connectionPromise = null;

    console.log("MongoDB connection closed.");
  }
};
