import mongoose from "mongoose";

const uri = process.env.MONGO_URI;
if (!uri) throw new Error("MONGO_URI env var is required");

const dbName = process.env.DB_NAME || "newspulse";
const connectionOptions = {
  dbName,
  autoIndex: false,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  family: 4,
};

if (!globalThis._mongoose) {
  globalThis._mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (globalThis._mongoose.conn) {
    return globalThis._mongoose.conn;
  }

  if (!globalThis._mongoose.promise) {
    globalThis._mongoose.promise = mongoose
      .connect(uri, connectionOptions)
      .then((m) => {
        console.log("MongoDB connected");
        globalThis._mongoose.conn = m;
        return m;
      })
      .catch((err) => {
        globalThis._mongoose.promise = null;
        console.error("MongoDB connection failed", err);
        throw err;
      });
  }

  return globalThis._mongoose.promise;
}
