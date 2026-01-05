import React from 'react';
import { Box, Container, Typography, useMediaQuery } from '@mui/material';

const drawerWidth = 240;

export default function MainContent({ sidebarOpen }) {
  const isMobile = useMediaQuery('(max-width:600px)');

  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        transition: 'margin-left 0.3s ease',
        marginLeft: isMobile ? 0 : sidebarOpen ? `${drawerWidth}px` : 0,
        padding: '88px 24px 24px',
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="h4" fontWeight="600" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1">
          Welcome to your modern and responsive dashboard!
        </Typography>
      </Container>
    </Box>
  );
}
