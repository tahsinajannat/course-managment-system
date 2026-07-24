const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('../config/db');
const authRoutes = require('../route/authRoutes');
const courseRoutes = require('../route/courseRoutes');
const userRoutes = require('../route/userRoutes');
const enrollmentRoutes = require('../route/enrollmentRoutes');
const certificateRoutes = require('../route/certificateRoutes');
const progressRoutes = require('../route/progressRoutes');
const quizRoutes = require('../route/quizRoutes');
const errorHandler = require('../middleware/errorHandler');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api', quizRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 8000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

start();

module.exports = app;
