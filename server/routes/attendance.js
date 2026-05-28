const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

// Mark or update attendance
router.post('/', async (req, res) => {
  const { studentId, date, status } = req.body;
  
  try {
    // Upsert the attendance record
    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date },
      { status },
      { new: true, upsert: true }
    );
    res.json(attendance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get attendance for a specific date
router.get('/date/:date', async (req, res) => {
  try {
    const attendance = await Attendance.find({ date: req.params.date });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get attendance for a specific student
router.get('/student/:id', async (req, res) => {
  try {
    const attendance = await Attendance.find({ studentId: req.params.id }).sort({ date: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get overall stats (for dashboard)
router.get('/stats', async (req, res) => {
  try {
    const totalRecords = await Attendance.countDocuments();
    const presentRecords = await Attendance.countDocuments({ status: 'Present' });
    
    // Quick percentage calculation
    let percentage = 0;
    if (totalRecords > 0) {
      percentage = Math.round((presentRecords / totalRecords) * 100);
    }
    
    res.json({
      total: totalRecords,
      present: presentRecords,
      percentage: percentage
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
