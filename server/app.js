import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import eventRoutes from './routes/eventRoutes.js';

const app = express();

// Enable Cross-Origin Resource Sharing and parse incoming JSON/form request bodies.
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health-check route to confirm the API server is running.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Evently API is running!',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', dashboardRoutes);

export default app;
