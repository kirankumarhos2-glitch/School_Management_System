import React from 'react';
import { Paper, Typography, Box, useTheme } from '@mui/material';
import API from '../api';

const EventsCalendar = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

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
        Events Calendar
      </Typography>
      <Box sx={{ color: isDark ? '#aaa' : '#666' }}>Upcoming events will appear here...</Box>
    </Paper>
  );
};

export default EventsCalendar;
