import React from 'react';
import { Box, Paper, Typography, useTheme, useMediaQuery } from '@mui/material';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const data = [
  { name: 'Jan', Expense: 4000 },
  { name: 'Feb', Expense: 3000 },
  { name: 'Mar', Expense: 2000 },
  { name: 'Apr', Expense: 2780 },
  { name: 'May', Expense: 1890 },
  { name: 'Jun', Expense: 2390 },
  { name: 'Jul', Expense: 3490 },
];

const TotalExpensesChart = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery('(max-width:600px)');

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        borderRadius: 4,
        backgroundColor: isDark ? '#333' : '#fff',
        height: '100%',
      }}
    >
      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Total Expenses
      </Typography>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid stroke={isDark ? '#555' : '#ccc'} strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke={isDark ? '#aaa' : '#333'} />
          <YAxis stroke={isDark ? '#aaa' : '#333'} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="Expense"
            stroke="#6a3fb3"
            strokeWidth={3}
            dot={{ stroke: '#6a3fb3', strokeWidth: 2, r: 4, fill: '#fff' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Paper>
  );
};

export default TotalExpensesChart;
