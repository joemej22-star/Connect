// Using environment variables is recommended
import mongoose from "mongoose";

const uri = "mongodb+srv://joemej22_db_user:19w05derS@cluster0.0lzpq44.mongodb.net/Connect?retryWrites=true&w=majority&appName=Cluster0";

const connectDB = async () => {
  try {
    await mongoose.connect(uri);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
  }
};

export default connectDB;