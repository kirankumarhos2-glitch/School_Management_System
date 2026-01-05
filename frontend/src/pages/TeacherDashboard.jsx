import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import {
  Box,
  Paper,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { styled } from '@mui/system';
import {
  FaUserGraduate,
  FaChalkboardTeacher,
  FaBook,
} from 'react-icons/fa';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

// === Styled Components ===
const StatCard = styled(motion(Paper))(({ theme }) => ({
  borderRadius: 20,
  padding: '24px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  height: '150px',
  boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
  cursor: 'pointer',
  background: theme.palette.mode === 'dark' ? '#2a2a2a' : '#F3F4FF',
  transition: 'all 0.4s ease',
  '&:hover': {
    transform: 'translateY(-10px) scale(1.04)',
    boxShadow: '0 12px 30px rgba(0,0,0,0.2)',
  },
}));

const IconWrapper = styled(motion.div)({
  borderRadius: '50%',
  width: 45,
  height: 45,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 24,
  color: '#fff',
  background: 'linear-gradient(135deg, #6a3fb3, #b36ff6)',
  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
});

const LabelText = styled(Typography)({
  fontSize: '1rem',
  fontWeight: 600,
  fontFamily: "'Poppins', sans-serif",
  background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
});

const ValueText = styled(Typography)(({ theme }) => ({
  fontSize: '1.2rem',
  fontWeight: 800,
  color: theme.palette.mode === 'dark' ? '#fff' : '#2f2f2f',
  fontFamily: "'Nunito', sans-serif",
}));

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery('(max-width:600px)');
  
  // --- States ---
  const [value, setValue] = useState(new Date());
  const [stats, setStats] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [monthlyTrendData, setMonthlyTrendData] = useState([]); 
  const [events, setEvents] = useState({});
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [animate, setAnimate] = useState(false);

  // Animate trigger
  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 500);
    return () => clearTimeout(t);
  }, []);

  // --- Navigation Handler ---
  const handleCardClick = (label) => {
    if (label === "My Students") {
      navigate('/StudentList');
    } 
    else if (label === "Assigned Classes") {
      navigate('/ClassSectionGrid');
    }
    else if (label === "Assigned Subjects") {
      navigate('/SubjectCards');
    }
  };

  // --- 1. Fetch Stats Cards ---
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    let userId = null;
    if (storedUser) userId = JSON.parse(storedUser).id; 

    if (userId) {
      API.post("/teacher-stats", { teacher_id: userId })
        .then((res) => {
          setStats(
            res.data.map((item) => {
              if (item.label === "My Students") return { ...item, icon: <FaUserGraduate /> };
              if (item.label === "Assigned Classes") return { ...item, icon: <FaChalkboardTeacher /> };
              if (item.label === "Assigned Subjects") return { ...item, icon: <FaBook /> };
              return item;
            })
          );
        })
        .catch((err) => console.error("Teacher Stats API ERROR:", err));
    }
  }, []);

  // --- 2. Fetch Today's Attendance (Bar Chart) ---
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    let userId = null;
    if (storedUser) userId = JSON.parse(storedUser).id; 

    if (userId) {
      API.post("/teachers(student-attendance)", { teacher_id: userId })
        .then((res) => {
          setAttendanceData(res.data);
        })
        .catch((err) => console.error("Error fetching attendance:", err));
    }
  }, []);

  // --- 3. Fetch Monthly Attendance Trend (Area Chart) ---
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    let userId = null;
    if (storedUser) userId = JSON.parse(storedUser).id; 

    if (userId) {
      API.post("/teacher-monthly-attendance", { teacher_id: userId })
        .then((res) => {
          setMonthlyTrendData(res.data);
        })
        .catch((err) => console.error("Error fetching monthly trend:", err));
    }
  }, []);

  // --- 4. Fetch Events ---
  useEffect(() => {
    API.get("/events")
      .then((response) => {
        let data = response.data;
        if (!Array.isArray(data)) data = [data];

        const formatted = {};
        data.forEach(ev => {
          if (!formatted[ev.date]) formatted[ev.date] = [];
          formatted[ev.date].push(ev.title_of_events);
        });
        setEvents(formatted);
      })
      .catch((error) => console.error("Error fetching events:", error));
  }, []);

  // --- Calendar Utilities ---
  const formatDate = useCallback((d) => {
    if (!d) return '';
    const date = new Date(d);
    const y = date.getFullYear();
    const m = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const highlightDates = Object.keys(events);

  useEffect(() => {
    const key = formatDate(value);
    setSelectedEvents(events[key] || []);
  }, [value, events, formatDate]);

  const handleCalendarChange = (date) => {
    setValue(date);
    const key = formatDate(date);
    setSelectedEvents(events[key] || []);
  };

  // === CUSTOM TOOLTIPS ===
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Box sx={{ backgroundColor: isDark ? '#333' : '#fff', p: 2, border: '1px solid #ccc', borderRadius: 2, boxShadow: 3 }}>
          <Typography variant="subtitle2" fontWeight="bold" mb={1} color={isDark ? '#fff' : '#000'}>{label}</Typography>
          {data.Status === 'Pending' ? (
            <Typography variant="body2" sx={{ color: 'orange', fontWeight: 'bold' }}>⚠️ Attendance Not Taken</Typography>
          ) : (
            <>
              <Typography variant="body2" sx={{ color: '#00C49F' }}>Present: <b>{data.Present}</b></Typography>
              <Typography variant="body2" sx={{ color: '#FF8042' }}>Absent: <b>{data.Absent}</b></Typography>
            </>
          )}
        </Box>
      );
    }
    return null;
  };

  return (
    <Box sx={{ mt: 6, position: 'relative' }}>
      <style>
        {`
          .react-calendar {
            width: 100%; border: none; font-family: 'Open Sans', sans-serif; font-size: 16px; border-radius: 20px; padding: 10px;
            background-color: ${isDark ? '#2a2a2a' : 'white'}; color: ${isDark ? '#fff' : 'black'}; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          }
          .react-calendar--dark { background-color: #2a2a2a; color: #fff; }
          .react-calendar__navigation button { background: none; color: #2f80ed; font-weight: 600; }
          .react-calendar__tile { border-radius: 8px; padding: 10px 0; color: ${isDark ? '#ddd' : 'inherit'}; }
          .react-calendar__tile:enabled:hover, .react-calendar__tile:enabled:focus { background-color: ${isDark ? '#444' : '#e6e6e6'}; }
          .react-calendar__tile--now { background: transparent; font-weight: bold; color: #2f80ed; }
          .react-calendar__tile--active, .highlight { background: linear-gradient(135deg, #2f80ed, #00c6ff) !important; color: white !important; font-weight: bold; }
        `}
      </style>

      {/* Background Header */}
      {!isMobile && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Box sx={{ backgroundColor: isDark ? '#524f4f' : '#bca7f3', borderRadius: 7, height: 120, maxWidth: 1400, mx: 'auto' }} />
        </motion.div>
      )}

      {/* 1. Stats Cards Section */}
      <Box sx={{ maxWidth: 1280, mx: 'auto', mt: !isMobile ? '-60px' : 0, px: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        {stats.map((stat, index) => (
          <StatCard 
            key={index} 
            onClick={() => handleCardClick(stat.label)}
            initial={{ opacity: 0, y: 50 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: index * 0.2, duration: 0.6, type: 'spring' }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <IconWrapper animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
                {stat.icon}
              </IconWrapper>
              <LabelText>{stat.label}</LabelText>
            </Box>
            <ValueText>{animate && <CountUp end={stat.value} duration={2} separator="," />}</ValueText>
          </StatCard>
        ))}
      </Box>

      {/* 2. Today's Attendance Graph */}
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.8, type: 'spring' }}
        style={{ flex: 2 }}
      >
        <Paper
          sx={{
            p: 2, borderRadius: 4, boxShadow: '0 6px 15px rgba(0,0,0,0.08)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            '&:hover': { transform: 'translateY(-6px) scale(1.02)', boxShadow: '0 12px 25px rgba(0,0,0,0.15)' },
            maxWidth: 1280, mx: 2, my: 6,
          }}
        >
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.5 }}>
            <Typography fontWeight={700} fontSize="1.3rem" mb={2} sx={{ background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: "'Poppins', sans-serif", letterSpacing: '0.5px' }}>
              Today's Attendance Overview
            </Typography>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, duration: 0.7 }}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#444' : '#ccc'} />
                <XAxis dataKey="class_name" tick={{ fontSize: 12, fontWeight: 600, fill: isDark ? '#e0e0e0' : '#555' }} />
                <YAxis allowDecimals={false} tick={{ fill: isDark ? '#e0e0e0' : '#555' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: isDark ? '#e0e0e0' : '#333' }} />
                <Bar dataKey="Present" fill="#00C49F" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Absent" fill="#FF8042" name="Absent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </Paper>
      </motion.div>

      {/* 3. Monthly Trend & Calendar Section */}
      <Box sx={{ mt: 6, px: 2, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, maxWidth: 1280, mx: 'auto' }}>
        
        {/* NEW: Monthly Attendance Trend */}
        <motion.div initial={{ opacity: 0, y: 60, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.5, duration: 0.8, type: 'spring' }} style={{ flex: 2 }}>
          <Paper sx={{ p: 2, borderRadius: 4, boxShadow: '0 6px 15px rgba(0,0,0,0.08)', transition: 'transform 0.3s ease, box-shadow 0.3s ease', '&:hover': { transform: 'translateY(-6px) scale(1.02)', boxShadow: '0 12px 25px rgba(0,0,0,0.15)' } }}>
            <Typography fontWeight={700} fontSize="1.3rem" mb={2} sx={{ background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: "'Poppins', sans-serif", letterSpacing: '0.5px' }}>
              Monthly Attendance Trend ({new Date().toLocaleString('default', { month: 'long' })})
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00C49F" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#00C49F" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF8042" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#FF8042" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: isDark ? '#e0e0e0' : '#555' }} />
                <YAxis tick={{ fill: isDark ? '#e0e0e0' : '#555' }} />
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#444' : '#ccc'} />
                <Tooltip contentStyle={{ backgroundColor: isDark ? '#333' : '#fff', borderRadius: 10, border: '1px solid #ccc' }} />
                <Legend wrapperStyle={{ color: isDark ? '#e0e0e0' : '#333' }} />
                <Area type="monotone" dataKey="Present" stroke="#00C49F" fillOpacity={1} fill="url(#colorPresent)" />
                <Area type="monotone" dataKey="Absent" stroke="#FF8042" fillOpacity={1} fill="url(#colorAbsent)" />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </motion.div>

        {/* Calendar */}
        <motion.div initial={{ opacity: 0, x: 50, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ delay: 1, duration: 0.7, type: 'spring' }} style={{ flex: 1 }}>
          <Paper sx={{ p: 2, borderRadius: 4, boxShadow: '0 6px 15px rgba(0,0,0,0.08)', transition: 'transform 0.3s ease, box-shadow 0.3s ease', '&:hover': { transform: 'translateY(-6px) scale(1.03)', boxShadow: '0 50px 30px rgba(0,0,0,0.15)' } }}>
            <Typography fontWeight={700} fontSize="1.3rem" mb={2} sx={{ background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: "'Poppins', sans-serif", letterSpacing: '0.5px' }}>
              Events Calendar
            </Typography>
            <Box sx={{ height: 300 }}>
              <Calendar onChange={handleCalendarChange} value={value} tileClassName={({ date }) => (highlightDates.includes(formatDate(date)) ? 'highlight' : null)} className={isDark ? 'react-calendar react-calendar--dark' : 'react-calendar'} />
            </Box>
            <Box mt={2}>
              {selectedEvents.length > 0 ? selectedEvents.map((ev, i) => (
                <Box key={i} sx={{ mt: 1, px: 2, py: 1, borderRadius: 2, background: isDark ? "linear-gradient(135deg, #2a2a2a, #3a3a3a)" : "linear-gradient(135deg, #f3e8ff, #e9d5ff)", color: isDark ? "#fff" : "#4a148c", fontWeight: 500 }}>
                  • {ev}
                </Box>
              )) : <Typography variant="body2" color="textSecondary" align="center" mt={2}>No events for this day</Typography>}
            </Box>
          </Paper>
        </motion.div>

      </Box>
    </Box>
  );
}