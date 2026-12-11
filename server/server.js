// Load environment variables before importing modules that may read process.env.
import 'dotenv/config';
import dns from 'node:dns';
import app from './app.js';
import connectDB from './config/db.js';

// Fix Node.js DNS SRV resolution issues on Windows when connecting to MongoDB Atlas.
dns.setServers(['1.1.1.1', '8.8.8.8']);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB first so the server never accepts requests without a database.
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
