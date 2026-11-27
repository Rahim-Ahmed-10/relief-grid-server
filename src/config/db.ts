import mongoose from 'mongoose';

/**
 * Connect to MongoDB instance using MONGO_URI environment variable
 */
export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/reliefgrid';

    mongoose.connection.on('connected', () => {
      console.log(`[Database] MongoDB connected successfully to ${mongoose.connection.host}/${mongoose.connection.name}`);
    });

    mongoose.connection.on('error', (err) => {
      console.error(`[Database Error] MongoDB connection error:`, err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn(`[Database Warning] MongoDB disconnected. Attempting reconnection...`);
    });

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch (error) {
    console.error(`[Database Error] Could not connect to MongoDB: ${(error as Error).message}`);
    console.warn(`[Database Warning] Server will continue running, but database operations will fail until MongoDB is available.`);
  }
};

export default connectDB;
