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
  FaClipboardCheck,
  FaMoneyBillWave,
  FaBookReader,
  FaTasks,
} from "react-icons/fa";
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
   PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';


API.interceptors.request.use((req) => {
  const token = localStorage.getItem("authToken") || sessionStorage.getItem("authToken");
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});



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
const CustomYearlyTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;

    return (
      <div style={{
        background: "white",
        padding: "10px",
        borderRadius: "10px",
        boxShadow: "0px 4px 10px rgba(0,0,0,0.15)"
      }}>
        <strong>{label}</strong>
        <p style={{ color: "#FF8042", margin: 0 }}>Absent Days : {data.absent}</p>
        <p style={{ color: "#00C49F", margin: 0 }}>Present Days : {data.present}</p>
        <p style={{ color: "#7E7E7E", margin: 0 }}>Total Classes : {data.total}</p>
        <p style={{ color: "#6a3fb3", marginTop: 5 }}>
          Attendance : {data.percent}%
        </p>
      </div>
    );
  }
  return null;
};


export default function TeacherDashboard1() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery('(max-width:600px)');
  
  // --- States ---
  const [value, setValue] = useState(new Date());
  const [stats, setStats] = useState([]);
  const [events, setEvents] = useState({});
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [yearlyAttendance, setYearlyAttendance] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [installments, setInstallments] = useState([]);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalDue, setTotalDue] = useState(0);


  //Navigation

    const handleCardClick = (label) => {
    if (label === "Attendance") {
      navigate('/AttendanceReport');
    } 
    else if (label === "Fees Due") {
      navigate('/FeeCollectionReport');
    }
    else if (label === "Assigned Subjects") {
      navigate('/SubjectCards');
    }
  };


//Parents Stats

  useEffect(() => {
  const storedUser = localStorage.getItem("user");
  let parentId = null;

  if (storedUser) parentId = JSON.parse(storedUser).id;

  if (parentId) {
    API.post("/parent-stats", { parent_id: parentId })
      .then((res) => {

        const mappedStats = res.data.map((item) => {

          // Extract number including decimal
          const numericValue = Number(String(item.value).replace(/[^0-9.]/g, "")) || 0;
          let icon;
          switch (item.label) {
            case "Attendance":
              icon = <FaClipboardCheck />;
              break;
            case "Fees Due":
              icon = <FaMoneyBillWave />;
              break;
            case "Next Exam":
              icon = <FaBookReader />;
              break;
            case "Homework":
              icon = <FaTasks />;
              break;
          }

          return {
            ...item,
            icon,
            rawValue: item.value,
            value: numericValue
          };
        });

        setStats(mappedStats);
      })
      .catch((err) => console.log("Parent Stats API Error:", err));
  }
}, []);


// Yearly Attedence

useEffect(() => {
  const storedUser = localStorage.getItem("user");
  let parentId = null;

  if (storedUser) parentId = JSON.parse(storedUser).id;

  if (parentId) {
    API.post("/parent-yearly-attendance", { parent_id: parentId })
     .then((res) => {
  const updated = res.data.map(item => ({
    ...item,
    total: item.total ?? (item.present + item.absent) // ensure total exists
  }));

  setYearlyAttendance(updated);
})

      .catch((err) => console.log("Yearly Attendance API Error:", err));
  }
}, []);

//Fees Report
  const COLORS = ["#4ade80", "#FF8042", "#60a5fa","#FFBB28"];

  useEffect(() => {
  const storedUser = localStorage.getItem("user");
  if (!storedUser) return;

  const parentId = JSON.parse(storedUser)?.id; // ✔ Correct

  API.post("/parent-fees", { parent_id: parentId }) // ✔ send parent ID not student_id
    .then(res => {
      setChartData(res.data.chartData || []);
      setInstallments(res.data.installments || []);
      setTotalPaid(res.data.total_paid || 0);
      setTotalDue(res.data.total_due || 0);
    })
    .catch(err => console.log("Fee API Error:", err));
}, []);



  // Animate trigger
  // useEffect(() => {
  //   const t = setTimeout(() => setAnimate(true), 500);
  //   return () => clearTimeout(t);
  // }, []);


 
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
      <Box sx={{ maxWidth: 1280, mx: 'auto', mt: !isMobile ? '-60px' : 0, px: 2, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr', md: 'repeat(4, 1fr)' }, gap: 3 }}>
        {stats.map((stat, index) => (
          <StatCard 
            key={index} 
            onClick={() => handleCardClick(stat.label)}
            initial={{ opacity: 0, y: 50 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: index * 0.2, duration: 0.6, type: 'spring' }}
          >
             <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <IconWrapper>{stat.icon}</IconWrapper>
        <LabelText>{stat.label}</LabelText>
      </Box>

     <ValueText>
  {stat.label === "Fees Due"
    ? `₹${stat.value.toLocaleString()}`
    : stat.label === "Attendance"
    ? `${stat.value}%`
    : <CountUp end={stat.value} duration={2} separator="," />
  }
</ValueText>

    </StatCard>
  ))}
</Box>
      {/* 2. Today's Attendance Graph */}
     {/* 2. Yearly Attendance Chart */}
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
      <Typography fontWeight={700} fontSize="1.3rem" mb={2}
        sx={{
          background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: "'Poppins', sans-serif",
          letterSpacing: '0.5px'
        }}
      >
        Yearly Attendance Summary ({new Date().getFullYear()})
      </Typography>
    </motion.div>

    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9, duration: 0.7 }}>
     <ResponsiveContainer width="100%" height={300}>
  <BarChart data={yearlyAttendance}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="month" />
    <YAxis allowDecimals={false} />
    
    <Tooltip content={<CustomYearlyTooltip />} cursor={{ fill: "transparent" }} />


    <Legend />
    
    <Bar dataKey="present" fill="#00C49F" name="Present Days" radius={[5,5,0,0]} />
    <Bar dataKey="absent" fill="#FF8042" name="Absent Days" radius={[5,5,0,0]} />
  </BarChart>
</ResponsiveContainer>

    </motion.div>
  </Paper>
</motion.div>


      {/* 3. Monthly Trend & Calendar Section */}
       <Box 
  sx={{ 
    mt: 6, 
    px: 2, 
    display: 'flex', 
    flexDirection: { xs: "column", md: "row" }, 
    justifyContent: "space-between",
    gap: 3,
    maxWidth: 1280, 
    mx: 'auto'
  }}
>

  {/* Pie Chart Section */}
 <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{ flex: 2 }} 
    >
        <Paper sx={{ p: 3, borderRadius: 4 }}> 
            
            {/* Gradient Title (From your second code attempt) */}
            <Typography 
                fontWeight={700} 
                fontSize="1.3rem" 
                mb={2} 
                sx={{
                    // Using the same purple gradient style you provided
                    background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)', 
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontFamily: "'Poppins', sans-serif",
                    letterSpacing: '0.5px'
                }}
            >
                Fee Distribution
            </Typography>

            {/* Pie Chart (Configured for Donut style from image_bcbab7.png) */}
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie 
                        data={chartData.map(item => ({ ...item, value: Number(item.value) }))} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius={70} // Key change for Donut shape
                        outerRadius={110} 
                        // label is removed to match image 1
                        dataKey="value"
                        paddingAngle={5} // Adds spacing between slices
                    >
                        {/* Cell definition to apply colors */}
                        {chartData.map((entry, i) => (
                            <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip 
                         formatter={(value, name, props) => [`₹${value.toLocaleString()}`, props.payload.name]}
                    />
                    <Legend 
                        layout="horizontal" 
                        verticalAlign="bottom" 
                        align="center" 
                        wrapperStyle={{ paddingTop: 10 }} 
                    />
                </PieChart>
            </ResponsiveContainer>

            {/* Summary Box (From your second code attempt) */}
            <Box sx={{ mt: 2, textAlign: "center", fontSize: "1.1rem", fontWeight: 600 }}>
                <span style={{ color: "#22c55e" }}>Paid:</span> ₹{totalPaid.toLocaleString()} &nbsp;|&nbsp;
                <span style={{ color: "#ef4444" }}>Pending:</span> ₹{totalDue.toLocaleString()}
            </Box>
        </Paper>
    </motion.div>

  {/* Installment Section */}
 <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          style={{ flex: 1 }}
        >
          <Paper sx={{ p: 2, borderRadius: 4, minHeight: 300 }}>
            <Typography fontWeight={700} fontSize="1.3rem" mb={2}   sx={{
          background: 'linear-gradient(90deg, #6a3fb3, #b36ff6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: "'Poppins', sans-serif",
          letterSpacing: '0.5px'
        }}>Installment Status</Typography>

           {installments.map((item, i) => (
  <Box key={i} sx={{ mb: 2 }}>
    <Typography fontWeight={600}  >Installment {item.installment}</Typography>

    <Typography>
      ₹{item.expected_amount?.toLocaleString()}
    </Typography>

    <Typography sx={{ fontWeight: "bold", color: 
      item.status === "Paid" ? "green" :
      item.status === "Partially Paid" ? "#eab308" :
      "red"
    }}>
      {item.status}
    </Typography>

    <Typography fontSize="0.8rem" color="gray">
      {item.start_date} → {item.end_date}
    </Typography>

    {i < installments.length - 1 && <hr />}
  </Box>
))}

          </Paper>
        </motion.div>

</Box>

          </Box>
  );
}