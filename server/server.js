const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const studentRoutes = require('./routes/students');
const attendanceRoutes = require('./routes/attendance');
const authRoutes = require('./routes/auth');

app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/auth', authRoutes);

// Setup MongoDB Memory Server and connect Mongoose
let mongoServer;

const startServer = async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    await mongoose.connect(mongoUri);
    console.log(`MongoDB successfully connected to in-memory database: ${mongoUri}`);

    // Create a default admin user on startup
    const User = require('./models/User');
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (!existingAdmin) {
      await User.create({
        username: 'admin',
        password: 'password', // in a real app this should be hashed
        role: 'admin'
      });
      console.log('Default Admin user created (username: admin, password: password)');
    }

    const existingTeacher = await User.findOne({ username: 'teacher' });
    if (!existingTeacher) {
      await User.create({
        username: 'teacher',
        password: 'password',
        role: 'teacher'
      });
      console.log('Default Teacher user created (username: teacher, password: password)');
    }
    
    const existingStudent = await User.findOne({ username: 'student' });
    if (!existingStudent) {
      await User.create({
        username: 'student',
        password: 'password',
        role: 'student'
      });
      console.log('Default Student user created (username: student, password: password)');
    }

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error starting the server:', error);
    process.exit(1);
  }
};

startServer();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoose.disconnect();
    await mongoServer.stop();
  }
  process.exit();
});
