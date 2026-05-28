import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, CheckCircle2, XCircle } from 'lucide-react';

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/students');
      if (res.ok) setStudents(await res.json());
    } catch (error) {
      console.error('Failed to fetch students');
    }
  };

  const fetchAttendanceForDate = async (selectedDate) => {
    try {
      const res = await fetch(`http://localhost:5000/api/attendance/date/${selectedDate}`);
      if (res.ok) {
        const data = await res.json();
        const attendanceMap = {};
        data.forEach(record => {
          attendanceMap[record.studentId] = record.status;
        });
        setAttendance(attendanceMap);
      }
    } catch (error) {
      console.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (date) {
      setLoading(true);
      fetchAttendanceForDate(date);
    }
  }, [date]);

  const handleMarkAttendance = async (studentId, status) => {
    // Optimistic UI update
    setAttendance(prev => ({ ...prev, [studentId]: status }));

    try {
      await fetch('http://localhost:5000/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, date, status })
      });
    } catch (error) {
      console.error('Failed to mark attendance');
      // Revert optimistic update on failure
      fetchAttendanceForDate(date);
    }
  };

  if (loading && students.length === 0) {
    return <div className="flex justify-center items-center h-full"><div className="spinner"></div></div>;
  }

  return (
    <div className="flex-col gap-6">
      
      <div className="card flex justify-between items-center bg-primary" style={{ backgroundImage: 'linear-gradient(to right, var(--primary-color), var(--primary-hover))', color: 'white', border: 'none' }}>
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Mark Attendance</h2>
          <p style={{ opacity: 0.9 }}>Select a date and mark students as Present or Absent.</p>
        </div>
        <div className="flex items-center gap-4 bg-white p-2 rounded-md" style={{ color: 'var(--text-primary)' }}>
          <CalendarIcon size={20} className="text-primary" />
          <input 
            type="date" 
            className="form-input" 
            style={{ border: 'none', padding: 0, outline: 'none', backgroundColor: 'transparent', fontWeight: '500' }}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="card mt-6 p-0" style={{ overflow: 'hidden' }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Class</th>
                <th className="text-center">Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center p-8 text-secondary">No students available.</td>
                </tr>
              ) : (
                students.map(student => (
                  <tr key={student._id}>
                    <td className="font-medium text-lg">{student.name}</td>
                    <td><span className="badge badge-success">{student.className}</span></td>
                    <td className="text-center">
                      {attendance[student._id] === 'Present' && <span className="badge badge-success px-3 py-1 text-sm"><CheckCircle2 size={14} className="mr-1" style={{display:'inline'}}/> Present</span>}
                      {attendance[student._id] === 'Absent' && <span className="badge badge-danger px-3 py-1 text-sm"><XCircle size={14} className="mr-1" style={{display:'inline'}}/> Absent</span>}
                      {!attendance[student._id] && <span className="badge px-3 py-1 text-sm" style={{backgroundColor: 'var(--border-color)', color: 'var(--text-secondary)'}}>Not Marked</span>}
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleMarkAttendance(student._id, 'Present')}
                          className={`btn ${attendance[student._id] === 'Present' ? 'btn-primary' : 'btn-outline'}`}
                          style={{ padding: '0.5rem 1rem' }}
                        >
                          Present
                        </button>
                        <button 
                          onClick={() => handleMarkAttendance(student._id, 'Absent')}
                          className={`btn ${attendance[student._id] === 'Absent' ? 'btn-danger' : 'btn-outline'}`}
                          style={{ padding: '0.5rem 1rem' }}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default TeacherDashboard;
