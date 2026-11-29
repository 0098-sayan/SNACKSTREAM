const mongoose = require("mongoose");
const env = require("../config/env");

mongoose.set("strictQuery", true);

async function connectdb(uri = env.MONGODB_URI) {
  mongoose.connection.on("disconnected", () => console.warn("[db] MongoDB disconnected"));
  mongoose.connection.on("reconnected", () => console.log("[db] MongoDB reconnected"));
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log("[db] MongoDB connected");
}

module.exports = connectdb;
