// Using environment variables is recommended
import mongoose from "mongoose";

const uri = "mongodb://joemej22_db_user:19w05derS@cluster0-shard-00-00.0lzpq44.mongodb.net:27017,cluster0-shard-00-01.0lzpq44.mongodb.net:27017,cluster0-shard-00-02.0lzpq44.mongodb.net:27017/Connect?ssl=true&replicaSet=atlas-xxxx-shard-0&authSource=admin&retryWrites=true&w=majority";

const connectDB = async () => {
  try {
    await mongoose.connect(uri);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
  }
};

export default connectDB;