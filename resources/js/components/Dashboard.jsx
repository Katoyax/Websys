import { useEffect, useState } from 'react';

export default function Dashboard({ token }) {
    const [stats, setStats] = useState({ total_courses: 0, weekly_hours: 0 });
    const [todaySchedule, setTodaySchedule] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const response = await fetch('http://localhost:8000/api/timetable/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await response.json();
                setStats(data);
            } catch (error) {
                console.error('Error fetching stats:', error);
            }
        }

        async function fetchTodaySchedule() {
            try {
                const response = await fetch('http://localhost:8000/api/timetable/today', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await response.json();
                setTodaySchedule(data);
            } catch (error) {
                console.error('Error fetching schedule:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
        fetchTodaySchedule();
    }, [token]);

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    return (
        <div className="dashboard">
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">📚</div>
                    <div className="stat-number">{stats.total_courses}</div>
                    <div>Enrolled Courses</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📅</div>
                    <div className="stat-number">{todaySchedule.length}</div>
                    <div>Today's Classes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">⏰</div>
                    <div className="stat-number">{stats.weekly_hours}</div>
                    <div>Weekly Hours</div>
                </div>
            </div>
            <div className="today-section">
                <h3>📌 Today's Schedule ({today})</h3>
                {todaySchedule.length === 0 ? (
                    <p>No classes today! 🎉</p>
                ) : (
                    todaySchedule.map((entry, idx) => (
                        <div key={idx} className="schedule-item">
                            <div className="schedule-time">
                                {entry.start_time?.substring(0,5)} - {entry.end_time?.substring(0,5)}
                            </div>
                            <div>
                                <strong>{entry.course?.course_code}</strong> - {entry.course?.course_name}
                                <br />
                                <small>📍 {entry.room || 'TBA'}</small>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}