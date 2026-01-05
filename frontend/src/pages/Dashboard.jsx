import React, { useState, useEffect, useCallback } from 'react';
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
  FaUsers,
  FaMoneyBillWave,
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
} from 'recharts';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
// import axios from "axios";

// === Mock Data ===
const feeData = [
  { day: 'Mon', online: 10, offline: 10 },
  { day: 'Tue', online: 170000, offline: 115000 },
  { day: 'Wed', online: 60000, offline: 220000 },
  { day: 'Thu', online: 160000, offline: 65000 },
  { day: 'Fri', online: 120000, offline: 110000 },
  { day: 'Sat', online: 165000, offline: 135000 },
  { day: 'Sun', online: 210000, offline: 110000 },
];

const expenseData = [
  { day: 'Mon', school: 140000, transport: 120000 },
  { day: 'Tue', school: 170000, transport: 115000 },
  { day: 'Wed', school: 60000, transport: 220000 },
  { day: 'Thu', school: 160000, transport: 65000 },
  { day: 'Fri', school: 120000, transport: 110000 },
  { day: 'Sat', school: 165000, transport: 135000 },
  { day: 'Sun', school: 210000, transport: 110000 },
];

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

export default function Dashboard() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery('(max-width:600px)');
  const [value, setValue] = useState(new Date());
  const [events, setEvents] = useState({});
  const [selectedEvents, setSelectedEvents] = useState([]);

   const [yearlyExpenses, setYearlyExpenses] = useState([]);
  
  
// const [expenseData, setExpenseData] = useState([]);
// useEffect(() => {
//   API.get("/expenses")
//     .then(res => {
//       // Map backend data to chart format
//       const data = res.data.map(item => ({
        
//         month: item.month,
//         total: parseFloat(item.total_amount)
//       }));
//       setExpenseData(data);
//     })
//     .catch(err => console.error(err));
// }, []);

const [expenseData, setExpenseData] = useState([]);

useEffect(() => {
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  API.get("/expenses")
    .then((res) => {
      const data = res.data.map((item) => {
        // ✅ Handle both "2025-03" or "Mar"
        let monthName;
        if (item.month.includes("-")) {
          const [year, monthNum] = item.month.split("-");
          monthName = monthNames[parseInt(monthNum, 10) - 1];
        } else {
          // assume backend sends "March" or "Mar"
          monthName = item.month.slice(0, 3);
        }

        return {
          month: monthName,
          total: parseFloat(item.total_amount) || 0,
        };
      });

      // ✅ Fill all months, even missing ones
      const fullData = monthNames.map((m) => {
        const found = data.find((d) => d.month === m);
        return found || { month: m, total: 0 };
      });

      setExpenseData(fullData);
    })
    .catch((err) => console.error("Error fetching expenses:", err));
}, []);


useEffect(() => {
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  API.get("/fees") // 👈 replace with your actual backend route
    .then((res) => {
      const data = res.data.map((item) => {
        const [year, monthNum] = item.month.split("-");
        const monthIndex = parseInt(monthNum, 10) - 1;
        return {
          month: monthNames[monthIndex],
          Paid: parseInt(item.Paid, 10),
          Pending: parseInt(item.Pending, 10),
        };
      });

      // fill missing months
      const fullData = monthNames.map((m) => {
        const item = data.find((d) => d.month === m);
        return item || { month: m, Paid: 0, Pending: 0 };
      });

      setMonthlyFees(fullData);
    })
    .catch((err) => console.error("Error fetching fee summary:", err));
}, []);

// Fetch events from API
useEffect(() => {
  API

  .get("/events")
  .then((response) => {
    let data = response.data;

    // Ensure it's an array
    if (!Array.isArray(data)) {
      data = [data];
    }

    // Convert to { "YYYY-MM-DD": [event1, event2] }
    const formatted = {};
    data.forEach(ev => {
      if (!formatted[ev.date]) {
        formatted[ev.date] = [];
      }
      formatted[ev.date].push(ev.title_of_events);
    });

    setEvents(formatted);
  })
  .catch((error) => {
    console.error("Error fetching events:", error);
  });

}, []);


  const [animate, setAnimate] = useState(false);
  const [stats, setStats] = useState([]);
  const [monthlyFees, setMonthlyFees] = useState([]);

  // Animate flag
  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 500);
    return () => clearTimeout(t);
  }, []);

 useEffect(() => {
  API.get("/fees")
    .then(res => {
      const data = res.data.map(item => {
        const date = new Date(item.month + '-01'); // convert YYYY-MM to Date
        return {
          month: monthNames[date.getMonth()],
          Paid: item.Paid,
          Pending: item.Pending,
        };
      });
      setMonthlyFees(data);
    })
    .catch(err => console.error(err));
}, []);


  // Fetch stats (your existing axios call)
  useEffect(() => {
    API
      .get("/stats")
      .then((response) => {
        const dataWithIcons = response.data.map((item) => {
          switch (item.label) {
            case "Total Students":
              return { ...item, icon: <FaUserGraduate /> };
            case "Total Teachers":
              return { ...item, icon: <FaChalkboardTeacher /> };
            case "Working Staff":
              return { ...item, icon: <FaUsers /> };
            case "Total Income":
              return { ...item, icon: <FaMoneyBillWave /> };
            default:
              return item;
          }
        });
        setStats(dataWithIcons);
      })
      .catch((error) => {
        console.error("Error fetching stats:", error);
      });
  }, []);

  // Utility: format date as YYYY-MM-DD
  const formatDate = useCallback((d) => {
    if (!d) return '';
    const date = new Date(d);
    const y = date.getFullYear();
    const m = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  // derive highlighted dates from events keys
  const highlightDates = Object.keys(events);

  // Update selected events when the value or events change
  useEffect(() => {
    const key = formatDate(value);
    setSelectedEvents(events[key] || []);
  }, [value, events, formatDate]);

  // handle calendar change (click / select)
  const handleCalendarChange = (date) => {
    setValue(date);
    const key = formatDate(date);
    setSelectedEvents(events[key] || []);
  };

  // handle keyboard (Enter / Space) when the calendar is focused
  const handleCalendarKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const key = formatDate(value);
      setSelectedEvents(events[key] || []);
    }
  };

  return (
    <Box sx={{ mt: 6, position: 'relative' }}>
      <style>
        {`
          .react-calendar {
            width: 100%;
            border: none;
            font-family: 'Open Sans', sans-serif;
            font-size: 16px;
            border-radius: 20px;
            padding: 10px;
            background-color: white;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          }
          .react-calendar--dark {
            background-color: #1e1e1e;
            color: #fff;
          }
          .react-calendar__navigation button {
            background: none;
            color: #2f80ed;
            font-weight: 600;
          }
          .react-calendar__tile {
            border-radius: 8px;
            padding: 10px 0;
          }
          .react-calendar__tile--now {
            background: transparent;
            font-weight: bold;
            color: #2f80ed;
          }
          .react-calendar__tile--active,
          .highlight {
            background: linear-gradient(135deg, #2f80ed, #00c6ff) !important;
            color: white !important;
            font-weight: bold;
          }
  

        `}
      </style>

      {/* Background Header */}
      {!isMobile && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Box sx={{ backgroundColor: isDark ? '#524f4f' : '#bca7f3', borderRadius: 7, height: 120, maxWidth: 1400, mx: 'auto' }} />
        </motion.div>
      )}

      {/* Stats Cards */}
      <Box sx={{ maxWidth: 1280, mx: 'auto', mt: !isMobile ? '-60px' : 0, px: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 3 }}>
        {stats.map((stat, index) => (
          <StatCard key={index} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.2, duration: 0.6, type: 'spring' }}>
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

  <motion.div
  initial={{ opacity: 0, y: 60, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  transition={{ delay: 0.5, duration: 0.8, type: 'spring' }}
  style={{ flex: 2 }}
>
  <Paper
    sx={{
      p: 2,
      borderRadius: 4,
      boxShadow: '0 6px 15px rgba(0,0,0,0.08)',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      '&:hover': { transform: 'translateY(-6px) scale(1.02)', boxShadow: '0 12px 25px rgba(0,0,0,0.15)' },
        maxWidth: 1280, mx:2, my:6, 
    }}
  >
    <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.5 }}>
      <Typography
        fontWeight={700}
        fontSize="1.3rem"
        mb={2}
        sx={{
          background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: "'Poppins', sans-serif",
          letterSpacing: '0.5px',
        }}
      >
        Total Fee Collection
      </Typography>
    </motion.div>

    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, duration: 0.7 }}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={monthlyFees} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fontWeight: 600 }}
          />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="Paid" fill="#2f80ed" radius={[6, 6, 0, 0]} />
          <Bar dataKey="Pending" fill="#b36ff3" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  </Paper>
</motion.div>




      {/* Expenses and Calendar */}
      <Box sx={{ mt: 6, px: 2, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, maxWidth: 1280, mx: 'auto' }}>
        {/* Total Expenses */}
        <motion.div initial={{ opacity: 0, y: 60, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.5, duration: 0.8, type: 'spring' }} style={{ flex: 2 }}>
          <Paper sx={{ p: 2, borderRadius: 4, boxShadow: '0 6px 15px rgba(0,0,0,0.08)', transition: 'transform 0.3s ease, box-shadow 0.3s ease', '&:hover': { transform: 'translateY(-6px) scale(1.02)', boxShadow: '0 12px 25px rgba(0,0,0,0.15)' } }}>
            <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.5 }}>
              <Typography fontWeight={700} fontSize="1.3rem" mb={2} sx={{ background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: "'Poppins', sans-serif", letterSpacing: '0.5px' }}>
                Total Expenses
              </Typography>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, duration: 0.7 }}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={expenseData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" fill="#2f80ed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>

            </motion.div>
          </Paper>
        </motion.div>

        {/* Calendar */}
        <motion.div initial={{ opacity: 0, x: 50, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ delay: 1, duration: 0.7, type: 'spring' }} style={{ flex: 1 }}>
          <Paper sx={{ p: 2, borderRadius: 4, boxShadow: '0 6px 15px rgba(0,0,0,0.08)', transition: 'transform 0.3s ease, box-shadow 0.3s ease', '&:hover': { transform: 'translateY(-6px) scale(1.03)', boxShadow: '0 50px 30px rgba(0,0,0,0.15)' } }}>
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.5 }}>
              <Typography fontWeight={700} fontSize="1.3rem" mb={2} sx={{ background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: "'Poppins', sans-serif", letterSpacing: '0.5px' }}>
                Events Calendar
              </Typography>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.4, duration: 0.7 }}>
              <Box sx={{ height: 300 }}>
                <Calendar
                  onChange={handleCalendarChange}
                  value={value}
                  tileClassName={({ date }) => (highlightDates.includes(formatDate(date)) ? 'highlight' : null)}
                  onKeyDown={handleCalendarKeyDown}
                  className={isDark ? 'react-calendar react-calendar--dark' : 'react-calendar'}
                />
              </Box>
            </motion.div>

            {/* Events List */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.6 }}>
              <Typography variant="h6" mt={6} fontWeight={600} sx={{ color: theme.palette.text.primary }}>
                {/* {selectedEvents.length > 0 ? `Events on ${formatDate(value)}` : 'No events for this day'} */}
              </Typography>
              {selectedEvents.map((ev, i) => (
                <Box
                  key={i}
                  sx={{
                    mt: 1,
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    background: isDark ? "linear-gradient(135deg, #2a2a2a, #3a3a3a)" : "linear-gradient(135deg, #f3e8ff, #e9d5ff)",
                    color: isDark ? "#fff" : "#4a148c",
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                  }}
                >
                  • {ev}
                </Box>
              ))}

            </motion.div>
          </Paper>
        </motion.div>
      </Box>
    </Box>
  );
}
