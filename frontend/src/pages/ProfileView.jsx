import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import {
  CssBaseline, Typography, Avatar, Box, Container, Paper,
  Divider, Table, TableBody, TableRow, TableCell, GlobalStyles,
  Chip, Stack, Button, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField
} from '@mui/material';
import { Edit, Save, Cancel } from '@mui/icons-material';

// --- Theme ---
const theme = createTheme({
  palette: {
    primary: { main: '#654EC0' },
    secondary: { main: '#8bc34a' },
    background: { default: '#f4f6f9' },
  },
  typography: { fontFamily: 'Roboto, sans-serif' },
});

// --- Helper: Identity Row ---
const IdentityStat = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#333' }}>{value}</Typography>
  </Box>
);

export default function ProfileView() {
  const [profile, setProfile] = useState(null);
  const [profileDetails, setProfileDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Edit Dialog States
  const [openEdit, setOpenEdit] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);

  // Get ID safely
  const getUserId = () => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) return null;
    try {
      return JSON.parse(storedUser).id;
    } catch {
      return null;
    }
  };

  const userId = getUserId();

  // --- Fetch Data ---
  const fetchProfile = () => {
    if (!userId) {
      setError("Please log in again.");
      setLoading(false);
      return;
    }

    axios.get(`http://localhost:8000/api/profile/${userId}`)
      .then(response => {
        const data = response.data;
        setProfile(data);
        
        // Prepare display data
        setProfileDetails([
          { label: 'Contact', value: data.contact },
          { label: 'Email', value: data.email },
          { label: 'Gender', value: data.gender },
          { label: 'Date Of Birth', value: data.dob },
          { label: 'Qualification', value: data.qualification },
        ]);

        // Prepare Edit Form Data (Initial values)
        setEditFormData({
          contact: data.contact || '',
          qualification: data.qualification || '',
          gender: data.gender || '',
          dob: data.dob || ''
        });
        
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("Failed to load profile.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // --- Handlers ---
  const handleEditOpen = () => setOpenEdit(true);
  const handleEditClose = () => setOpenEdit(false);

  const handleInputChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    setSaveLoading(true);
    axios.put(`http://localhost:8000/api/profile/update/${userId}`, editFormData)
      .then(response => {
        setSaveLoading(false);
        setOpenEdit(false);
        fetchProfile(); // Refresh data to show updates
        alert("Profile Updated Successfully!");
      })
      .catch(err => {
        setSaveLoading(false);
        alert("Failed to update profile.");
        console.error(err);
      });
  };

  if (loading) return <Box sx={{display:'flex', justifyContent:'center', mt:10}}><CircularProgress /></Box>;
  if (error) return <Typography color="error" align="center" sx={{mt:5}}>{error}</Typography>;
  if (!profile) return null;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={{ body: { backgroundColor: '#f4f6f9' } }} />
      <Container maxWidth="lg" sx={{ mt: 3, mb: 3 }}>

        {/* --- MAIN LAYOUT (CSS GRID) --- */}
        <Box 
          sx={{ 
            display: 'grid', 
            gap: 3, // Spacing between left and right panel
            
            // ▼▼▼ ADJUST WIDTHS HERE ▼▼▼
            // xs: Mobile (1 column)
            // md: Desktop (Left 30%, Right fills the rest)
            gridTemplateColumns: { xs: '1fr', md: '30% 1fr' }, 
            
            alignItems: 'start'
          }}
        >

          {/* LEFT: Identity Card */}
          <Paper sx={{ height: '100%', borderRadius: 3, overflow: 'hidden' }}>
            <Box sx={{ height: 80, background: 'linear-gradient(135deg, #654EC0 0%, #876FD4 100%)' }} />
            <Box sx={{ px: 3, pb: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box sx={{ mt: -6, mb: 2 }}>
                <Avatar
  alt={profile.name}
  src={profile.avatar}
  sx={{
    width: 128,
    height: 128,
    border: '4px solid #fff',
    bgcolor: '#654EC0',
    fontSize: '3rem',

    // ✅ Make image fit properly
    img: {
      objectFit: 'cover',   // or 'contain'
      width: '100%',
      height: '100%',
    }
  }}
>
  {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
</Avatar>

              </Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>{profile.name}</Typography>
              <Chip label={profile.role} size="small" sx={{ mb: 3, mt: 1, fontWeight: 600, bgcolor: '#e0e7ff', color: '#4338ca' }} />
              
              <Stack divider={<Divider flexItem />} spacing={2} sx={{ width: '100%', px: 2 }}>
                <IdentityStat label="ID" value={profile.display_id || profile.id} />
                <IdentityStat label="Dept" value={profile.dept} />
                <IdentityStat label="Exp" value={`${profile.experience} Yrs`} />
              </Stack>
            </Box>
          </Paper>

          {/* RIGHT: Details Table */}
          <Paper sx={{ borderRadius: 3, overflow: 'hidden', height: '100%' }}>
            <Box sx={{ bgcolor: '#654EC0', p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>Personal Information</Typography>
              
              <Button 
                variant="contained" 
                size="small" 
                startIcon={<Edit />} 
                onClick={handleEditOpen}
                sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}
              >
                Edit
              </Button>
            </Box>
            <Table>
              <TableBody>
                {profileDetails.map((row, index) => (
                  <TableRow key={index} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#fafafa' } }}>
                    <TableCell sx={{ color: '#666', fontWeight: 500, pl: 3 }}>{row.label}</TableCell>
                    <TableCell sx={{ color: '#333', fontWeight: 500 }}>{row.value || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>

        </Box>
        {/* --- END MAIN LAYOUT --- */}

        {/* --- EDIT DIALOG --- */}
        <Dialog open={openEdit} onClose={handleEditClose} fullWidth maxWidth="sm">
          <DialogTitle sx={{ fontWeight: 'bold', color: '#654EC0' }}>Edit Profile</DialogTitle>
          <DialogContent>
            <Box component="form" sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              
              <TextField
                label="Contact Number"
                name="contact"
                value={editFormData.contact}
                onChange={handleInputChange}
                fullWidth
                variant="outlined"
              />
              
              <TextField
                label="Qualification"
                name="qualification"
                value={editFormData.qualification}
                onChange={handleInputChange}
                fullWidth
                variant="outlined"
              />

              <TextField
                label="Date of Birth"
                name="dob"
                type="date"
                value={editFormData.dob}
                onChange={handleInputChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="Gender"
                name="gender"
                select
                SelectProps={{ native: true }}
                value={editFormData.gender}
                onChange={handleInputChange}
                fullWidth
              >
                 <option value="Male">Male</option>
                 <option value="Female">Female</option>
                 <option value="Other">Other</option>
              </TextField>

            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleEditClose} color="inherit" startIcon={<Cancel />}>Cancel</Button>
            <Button 
              onClick={handleSave} 
              variant="contained" 
              color="primary" 
              startIcon={saveLoading ? <CircularProgress size={20} color="inherit"/> : <Save />}
              disabled={saveLoading}
            >
              {saveLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </Dialog>

      </Container>
    </ThemeProvider>
  );
}