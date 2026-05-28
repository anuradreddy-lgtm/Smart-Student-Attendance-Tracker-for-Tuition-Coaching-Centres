import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, User as UserIcon, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const StudentDashboard = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/students');
        if (res.ok) {
          const data = await res.json();
          setStudents(data);
          if (data.length > 0) {
            setSelectedStudent(data[0]); // Select first student by default
          }
        }
      } catch (error) {
        console.error('Failed to fetch students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      const fetchAttendance = async () => {
        try {
          const res = await fetch(`http://localhost:5000/api/attendance/student/${selectedStudent._id}`);
          if (res.ok) {
            setAttendance(await res.json());
          }
        } catch (error) {
          console.error('Failed to fetch attendance');
        }
      };
      fetchAttendance();
    }
  }, [selectedStudent]);

  if (loading) {
    return <div className="flex justify-center items-center h-full"><div className="spinner"></div></div>;
  }

  if (students.length === 0) {
    return (
      <div className="card text-center p-8">
        <h2 className="text-xl font-bold mb-2">No Students Found</h2>
        <p className="text-secondary">Please ask the Admin to add students first.</p>
      </div>
    );
  }

  const presentCount = attendance.filter(a => a.status === 'Present').length;
  const absentCount = attendance.filter(a => a.status === 'Absent').length;
  const totalClasses = presentCount + absentCount;
  const percentage = totalClasses === 0 ? 0 : Math.round((presentCount / totalClasses) * 100);

  const pieData = [
    { name: 'Present', value: presentCount, color: 'var(--accent-color)' },
    { name: 'Absent', value: absentCount, color: 'var(--danger-color)' },
  ];

  return (
    <div className="flex-col gap-6">
      
      {/* Student Selector (For demo purposes) */}
      <div className="card flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gray-100 rounded-full" style={{ backgroundColor: 'var(--bg-color)' }}>
            <UserIcon size={24} className="text-secondary" />
          </div>
          <div>
            <p className="text-sm text-secondary font-medium">Viewing Attendance For</p>
            <select 
              className="form-select mt-1" 
              style={{ border: 'none', padding: 0, fontWeight: 'bold', fontSize: '1.25rem', backgroundColor: 'transparent', boxShadow: 'none', cursor: 'pointer' }}
              value={selectedStudent?._id}
              onChange={(e) => setSelectedStudent(students.find(s => s._id === e.target.value))}
            >
              {students.map(student => (
                <option key={student._id} value={student._id}>{student.name} (Class: {student.className})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3">
        <div className="card text-center">
          <p className="text-secondary font-medium mb-2">Overall Percentage</p>
          <h3 className="text-4xl font-bold" style={{ color: percentage >= 75 ? 'var(--accent-color)' : percentage >= 50 ? 'var(--warning-color)' : 'var(--danger-color)' }}>
            {percentage}%
          </h3>
          <p className="text-sm text-secondary mt-2">Target: 75%</p>
        </div>
        <div className="card text-center">
          <p className="text-secondary font-medium mb-2">Classes Attended</p>
          <h3 className="text-4xl font-bold text-primary">{presentCount} <span className="text-xl text-secondary font-normal">/ {totalClasses}</span></h3>
        </div>
        <div className="card flex justify-center items-center" style={{ height: '140px' }}>
          {totalClasses > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={30} outerRadius={50} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-secondary">No data yet</p>
          )}
        </div>
      </div>

      {/* Attendance History */}
      <div className="card mt-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <CalendarIcon size={20} className="text-primary" /> Attendance History
        </h2>
        
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.length === 0 ? (
                <tr>
                  <td colSpan="2" className="text-center p-8 text-secondary">No attendance records found for this student.</td>
                </tr>
              ) : (
                attendance.map(record => (
                  <tr key={record._id}>
                    <td className="font-medium">{new Date(record.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                    <td>
                      <span className={`badge ${record.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                        {record.status}
                      </span>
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

export default StudentDashboard;
