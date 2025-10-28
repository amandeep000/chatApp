import mongoose, { mongo } from "mongoose";

const connectDB = async (retries = 5, delay = 3000) => {
  try {
    const url = process.env.MONGO_URI;

    if (!url) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }
    await mongoose.connect(url, {
      dbName: "chatApp",
      autoIndex: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4,
    });
    console.log("MongoDB connected successfully");

    mongoose.connection.on("connected", () => {
      console.log("Mongoose connection established ");
    });

    mongoose.connection.on("error", (err) => {
      console.error(`Mongoose connection error: ${err}`);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("Mongoose connection disconnected");
    });

    mongoose.connection.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("Mongoose connection closed due to app termination");
      process.exit(0);
    });
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);

    if (retries > 0) {
      console.log(
        ` Retrying connection in ${delay / 1000}s... (${
          retries - 1
        } retries left)`
      );
      setTimeout(() => connectDB(retries - 1, delay), delay);
    } else {
      console.error(
        " Could not connect to MongoDB after multiple attempts. Exiting..."
      );
      process.exit(1);
    }
  }
};

export default connectDB;
