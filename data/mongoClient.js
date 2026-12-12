import { MongoClient } from "mongodb";

let client;
let database;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
  const databaseName = process.env.MONGODB_DB ?? "garden_inventory";

  client = new MongoClient(uri);
  await client.connect();

  database = client.db(databaseName);
  await database.command({ ping: 1 });

  await database.collection("products").createIndex(
    { ownerId: 1 },
    { name: "plants_by_owner" },
  );
  await database.collection("sessions").createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0, name: "expire_sessions" },
  );

  console.log(`Connected to MongoDB database: ${databaseName}`);
}

export function getPlantsCollection() {
  if (!database) {
    throw new Error("MongoDB is not connected yet");
  }
  return database.collection("products");
}

export async function closeDatabase(params) {
  if (client) {
    await client.close();
  }
}