import React, {  useEffect, useState } from 'react';
import {
  AppBar, Toolbar, IconButton, Typography, Box,
  InputBase, Avatar, Tooltip, Menu, MenuItem,
  useTheme,
} from '@mui/material';
import { styled } from '@mui/system';
import { FaBars, FaMoon, FaSun } from 'react-icons/fa';
import { FiSearch } from 'react-icons/fi';
import { MdOutlineMenuOpen } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import schoolLogo from '../assets/School logo.png';

// 🔍 Search Box
const SearchBox = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  backgroundColor: theme.palette.mode === 'dark' ? '#2a2a2a' : '#e5e8ea',
  padding: '4px 12px',
  borderRadius: '30px',
  marginLeft: theme.spacing(2),
  marginRight: theme.spacing(2),
  flexGrow: 1,
  maxWidth: 400,
  color: theme.palette.text.primary,
}));

// 🌈 Gradient Icon Button
const GradientButton = styled(IconButton)(({ theme }) => ({
  background:
    theme.palette.mode === 'dark'
      ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
      : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
  color: '#fff',
  width: 40,
  height: 40,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '&:hover': {
    opacity: 0.9,
  },
  transition: 'all 0.3s ease',
}));

export default function Header({ onToggleSidebar, darkMode, toggleDarkMode, sidebarOpen, setAuthenticated }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();
  const theme = useTheme();
  const [user, setUser] = useState(null);

useEffect(() => {
  
  const storedUser = localStorage.getItem('user');
  // alert(storedUser)
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  } 
}, []);


  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleNavigate = (path) => {
    navigate(path);
    handleMenuClose();
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    setAuthenticated(false); 
    navigate('/login');
    handleMenuClose();
  };

  return (
    <AppBar
      position="fixed"
      elevation={1}
      color="default"
      sx={{
        zIndex: 1300,
        backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#ffffff',
        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: 2 }}>
        {/* 🔗 Logo + Sidebar Toggle */}
        <Box display="flex" alignItems="center" gap={2}>
          <img src={schoolLogo} alt="Logo" style={{ height: 40 }} />
          <Typography variant="h6" fontWeight="bold" fontFamily="Open Sans, sans-serif">
            School
          </Typography>
          <Tooltip title="Toggle Sidebar">
            <GradientButton onClick={onToggleSidebar}>
              {sidebarOpen ? <MdOutlineMenuOpen /> : <FaBars />}
            </GradientButton>
          </Tooltip>
        </Box>

        {/* 🔍 Search Bar */}
        <SearchBox sx={{ display: { xs: 'none', sm: 'flex' } }}>
          <FiSearch style={{ marginRight: 8 }} />
          <InputBase placeholder="Search..." fullWidth />
        </SearchBox>

        {/* 🔔 🔆 👤 Right Icons */}
        <Box display="flex" alignItems="center" gap={2}>
          <NotificationBell />

          <Tooltip title="Toggle Theme">
            <GradientButton onClick={toggleDarkMode}>
              {darkMode ? <FaSun /> : <FaMoon />}
            </GradientButton>
          </Tooltip>

          <Box display="flex" alignItems="center" sx={{ cursor: 'pointer' }} onClick={handleMenuOpen}>
            <Avatar src="https://i.pravatar.cc/40" sx={{ width: 36, height: 36 }} />
            <Typography
              fontWeight={600}
              color="text.primary"
              fontFamily="'Open Sans', sans-serif"
              sx={{ display: { xs: 'none', sm: 'block' }, ml: 1 }}
            >
             {user?.name}
            </Typography>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem onClick={() => handleNavigate('/profile')}>Profile</MenuItem>
            <MenuItem onClick={() => handleNavigate('/settings')}>Settings</MenuItem>
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
