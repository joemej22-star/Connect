// configs/db.js
import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGODB_URL) {
    console.error("Error: MONGODB_URL not set in environment");
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URL, {
      // these options are defaults now, but safe to keep
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;