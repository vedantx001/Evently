import mongoose from 'mongoose';

/**
 * Establishes a MongoDB connection using Mongoose.
 * Defaults to process.env.MONGO_URI when no URI argument is provided.
 */
const connectDB = async (uri = process.env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MongoDB connection URI is missing. Please set MONGO_URI.');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

export default connectDB;
