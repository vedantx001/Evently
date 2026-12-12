// Load environment variables before importing modules that may read process.env.
import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';

// Fix Node.js DNS SRV resolution issues on Windows when connecting to MongoDB Atlas.
if (process.platform === 'win32' && process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
}

const PORT = process.env.PORT || 5000;
let server = null;
let isShuttingDown = false;

mongoose.connection.on('error', (error) => {
  console.error(`MongoDB connection error: ${error.message}`);
});

mongoose.connection.on('disconnected', () => {
  if (!isShuttingDown) {
    console.warn('MongoDB disconnected');
  }
});

const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`Received ${signal}. Shutting down gracefully...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    clearTimeout(forceExitTimer);
    process.exit(0);
  } catch (error) {
    console.error(`Error during graceful shutdown: ${error.message}`);
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

const startServer = async () => {
  try {
    // Connect to MongoDB first so the server never accepts requests without a database.
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
