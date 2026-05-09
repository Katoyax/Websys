import { useEffect, useState } from 'react';

export default function Timetable({ token }) {
    const [entries, setEntries] = useState([]);
    const [courses, setCourses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        course_id: '',
        day_of_week: 'Monday',
        start_time: '09:00',
        end_time: '10:00',
        room: ''
    });

    useEffect(() => {
        fetchTimetable();
        fetchCourses();
    }, []);

    const fetchTimetable = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/timetable', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            setEntries(data);
        } catch (error) {
            console.error('Error fetching timetable:', error);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/courses');
            const data = await response.json();
            setCourses(data);
        } catch (error) {
            console.error('Error fetching courses:', error);
        }
    };

    const handleAddEntry = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/timetable', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                fetchTimetable();
                setShowForm(false);
                setFormData({ course_id: '', day_of_week: 'Monday', start_time: '09:00', end_time: '10:00', room: '' });
            }
        } catch (error) {
            console.error('Error adding entry:', error);
        }
    };

    const handleDeleteEntry = async (id) => {
        if (window.confirm('Delete this entry?')) {
            await fetch(`http://localhost:8000/api/timetable/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchTimetable();
        }
    };

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const timeSlots = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    const getEntryAtTime = (day, time) => {
        return entries.find(e => e.day_of_week === day && e.start_time <= time && e.end_time > time);
    };

    return (
        <div>
            <div className="timetable-header">
                <h2>My Timetable</h2>
                <button className="add-btn" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ Add Course'}
                </button>
            </div>

            {showForm && (
                <div className="form-card">
                    <h3>Add New Course</h3>
                    <form onSubmit={handleAddEntry}>
                        <select value={formData.course_id} onChange={(e) => setFormData({...formData, course_id: e.target.value})} required>
                            <option value="">Select Course</option>
                            {courses.map(c => <option key={c.id} value={c.id}>{c.course_code} - {c.course_name}</option>)}
                        </select>
                        <select value={formData.day_of_week} onChange={(e) => setFormData({...formData, day_of_week: e.target.value})}>
                            {days.map(d => <option key={d}>{d}</option>)}
                        </select>
                        <input type="time" value={formData.start_time} onChange={(e) => setFormData({...formData, start_time: e.target.value})} />
                        <input type="time" value={formData.end_time} onChange={(e) => setFormData({...formData, end_time: e.target.value})} />
                        <input type="text" placeholder="Room" value={formData.room} onChange={(e) => setFormData({...formData, room: e.target.value})} />
                        <button type="submit">Add</button>
                    </form>
                </div>
            )}

            <div className="timetable-wrapper">
                <table className="timetable">
                    <thead>
                        <tr>
                            <th>Time</th>
                            {days.map(d => <th key={d}>{d}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {timeSlots.map(time => (
                            <tr key={time}>
                                <td className="time-col">{time}</td>
                                {days.map(day => {
                                    const entry = getEntryAtTime(day, time);
                                    return (
                                        <td key={day}>
                                            {entry && (
                                                <div className="course-card">
                                                    <div className="course-code">{entry.course?.course_code}</div>
                                                    <div>{entry.course?.course_name}</div>
                                                    <div className="course-time">{entry.start_time?.substring(0,5)}-{entry.end_time?.substring(0,5)}</div>
                                                    <button onClick={() => handleDeleteEntry(entry.id)} className="delete-btn">Delete</button>
                                                </div>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}