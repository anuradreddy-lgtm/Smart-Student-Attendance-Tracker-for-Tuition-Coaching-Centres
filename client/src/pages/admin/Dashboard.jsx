import { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Trash2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, present: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  
  // Add Student State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', className: '', phone: '' });
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    try {
      const [studentsRes, statsRes] = await Promise.all([
        fetch('http://localhost:5000/api/students'),
        fetch('http://localhost:5000/api/attendance/stats')
      ]);
      
      if (studentsRes.ok) setStudents(await studentsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (error) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewStudent({ name: '', className: '', phone: '' });
        fetchData();
      }
    } catch (error) {
      console.error('Failed to add student');
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/students/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchData();
    } catch (error) {
      console.error('Failed to delete student');
    }
  };

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.className.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const chartData = [
    { name: 'Present', value: stats.present, fill: 'var(--accent-color)' },
    { name: 'Absent', value: stats.total - stats.present, fill: 'var(--danger-color)' }
  ];

  if (loading) {
    return <div className="flex justify-center items-center h-full"><div className="spinner"></div></div>;
  }

  return (
    <div className="flex-col gap-6">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-3">
        <div className="card flex items-center gap-4">
          <div className="p-4" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: 'var(--primary-color)' }}>
            <Users size={32} />
          </div>
          <div>
            <p className="text-secondary text-sm font-medium">Total Students</p>
            <h3 className="text-3xl font-bold">{students.length}</h3>
          </div>
        </div>
        
        <div className="card flex items-center gap-4">
          <div className="p-4" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: 'var(--accent-color)' }}>
            <BarChart size={32} width={32} height={32} />
          </div>
          <div>
            <p className="text-secondary text-sm font-medium">Overall Attendance</p>
            <h3 className="text-3xl font-bold">{stats.percentage}%</h3>
          </div>
        </div>

        <div className="card flex flex-col justify-center">
          <p className="text-secondary text-sm font-medium mb-2">Today's Ratio</p>
          <div style={{ height: '60px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 0, left: -40, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Student List Section */}
      <div className="card mt-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Student Directory</h2>
          <div className="flex gap-4">
            <div className="flex items-center">
              <Search className="text-secondary" style={{ position: 'absolute', marginLeft: '12px' }} size={16} />
              <input 
                type="text" 
                className="form-input" 
                style={{ paddingLeft: '2.5rem', paddingRight: '1rem', paddingTop: '0.5rem', paddingBottom: '0.5rem' }} 
                placeholder="Search students..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
              <UserPlus size={16} /> Add Student
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Class</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center p-8 text-secondary">No students found.</td>
                </tr>
              ) : (
                filteredStudents.map(student => (
                  <tr key={student._id}>
                    <td className="font-medium">{student.name}</td>
                    <td><span className="badge badge-success">{student.className}</span></td>
                    <td>{student.phone}</td>
                    <td className="text-secondary">{new Date(student.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => handleDeleteStudent(student._id)} className="btn btn-danger" style={{ padding: '0.4rem' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
        }}>
          <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 className="text-xl font-bold mb-4">Add New Student</h2>
            <form onSubmit={handleAddStudent}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input" required value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Class / Grade</label>
                <input type="text" className="form-input" required value={newStudent.className} onChange={e => setNewStudent({...newStudent, className: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-input" required value={newStudent.phone} onChange={e => setNewStudent({...newStudent, phone: e.target.value})} />
              </div>
              <div className="flex gap-4 mt-6">
                <button type="button" className="btn btn-outline w-full" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary w-full">Save Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
