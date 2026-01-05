import React, { useState } from 'react';
import {
  IconButton,
  Badge,
  Menu,
  Typography,
  Box,
  Divider,
  useTheme,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Tooltip,
  Fade,
  alpha,
  styled,
} from '@mui/material';
import { FaBell } from 'react-icons/fa';
import { MdNotificationsActive } from 'react-icons/md';

// 🎨 Styled gradient icon button
const GradientButton = styled(IconButton)(({ theme }) => ({
  width: 42,
  height: 42,
  borderRadius: '50%',
  background:
    theme.palette.mode === 'dark'
      ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
      : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
  color: '#fff',
  boxShadow:
    theme.palette.mode === 'dark'
      ? '0 0 10px rgba(255,255,255,0.05)'
      : '0 0 10px rgba(0,0,0,0.1)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'scale(1.05)',
    boxShadow:
      theme.palette.mode === 'dark'
        ? '0 0 16px rgba(255,255,255,0.1)'
        : '0 0 16px rgba(0,0,0,0.2)',
  },
}));

const NotificationBell = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const theme = useTheme();

  const notifications = [
    { id: 1, title: '🎓 New Admission', message: 'Student John Doe admitted.', time: '2 mins ago' },
    { id: 2, title: '💰 Fee Collected', message: '₹5000 collected from Grade 8.', time: '10 mins ago' },
    { id: 3, title: '🗓️ Attendance Marked', message: 'Attendance submitted for today.', time: '1 hour ago' },
    { id: 4, title: '📢 Event Update', message: 'Sports day rescheduled to 14th Aug.', time: '2 hours ago' },
  ];

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const glassBg = theme.palette.mode === 'dark'
    ? alpha('#1e1e1e', 0.9)
    : alpha('#ffffff', 0.75);

  return (
    <Box>
      <Tooltip title="Notifications">
        <GradientButton onClick={handleClick}>
          <Badge
            badgeContent={notifications.length}
            color="error"
            overlap="circular"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.7rem',
                height: 16,
                minWidth: 16,
                fontWeight: 600,
                backgroundColor: theme.palette.error.main,
              },
            }}
          >
            <FaBell size={18} />
          </Badge>
        </GradientButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        TransitionComponent={Fade}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          elevation: 16,
          sx: {
            width: 380,
            maxHeight: 500,
            borderRadius: 4,
            backdropFilter: 'blur(12px)',
            backgroundColor: glassBg,
            overflow: 'auto',
            p: 0,
            border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
            boxShadow:
              theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0,0,0,0.6)'
                : '0 8px 32px rgba(0,0,0,0.1)',
          },
        }}
      >
        <Box px={2} py={2}>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              color: theme.palette.text.primary,
              fontSize: '1.1rem',
            }}
          >
            🔔 Notifications
          </Typography>
        </Box>

        <Divider sx={{ mx: 2, borderColor: alpha(theme.palette.text.primary, 0.15) }} />

        {notifications.length > 0 ? (
          <List dense sx={{ px: 1, py: 0.5 }}>
            {notifications.map((note, idx) => (
              <ListItem
                key={note.id}
                alignItems="flex-start"
                sx={{
                  mb: 0.5,
                  px: 2,
                  py: 1.5,
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  backgroundColor: idx % 2 === 0
                    ? alpha(theme.palette.primary.light, 0.03)
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    cursor: 'pointer',
                  },
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      background:
                        theme.palette.mode === 'dark'
                          ? 'linear-gradient(to right, #3b3054, #5f4b8b)'
                          : 'linear-gradient(180deg, #bca7f3, #6a3fb3)',
                      color: '#fff',
                      fontSize: 20,
                      boxShadow: theme.palette.mode === 'dark'
                        ? '0 2px 6px rgba(255,255,255,0.05)'
                        : '0 2px 8px rgba(0,0,0,0.15)',
                    }}
                  >
                    <MdNotificationsActive />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="text.primary"
                    >
                      {note.title}
                    </Typography>
                  }
                  secondary={
                    <>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.4 }}
                      >
                        {note.message}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.disabled"
                        sx={{ display: 'block', mt: 0.5 }}
                      >
                        {note.time}
                      </Typography>
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Box px={2} py={4} textAlign="center">
            <Typography variant="body2" color="text.secondary">
              No new notifications
            </Typography>
          </Box>
        )}
      </Menu>
    </Box>
  );
};

export default NotificationBell;
