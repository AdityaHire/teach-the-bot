const mongoose = require("mongoose");

let connectPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing");

  if (!connectPromise) {
    connectPromise = mongoose
      .connect(uri)
      .then(() => {
        console.log("MongoDB connected");
      })
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }

  await connectPromise;
}

module.exports = connectDB;
