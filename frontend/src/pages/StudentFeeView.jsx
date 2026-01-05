import React, { useEffect, useState } from 'react';
import API from "../api";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  useTheme,
  Grid,
} from '@mui/material';
import { Search, Visibility } from '@mui/icons-material';
import axios from 'axios';

const studentData = [
  {
    id: 1,
    name: 'Varun',
    class: '1',
    section: 'A',
    email: 'varun@gmail.com',
    contact: '916456767646',
    totalFees: '₹10,000',
    paidDate: '2025-07-10',
    dueDate: '—',
    feeBreakdown: [
      { id: 1, type: 'Tuition', amount: '₹5000', paid: 5000, date: '2025-07-01' },
      { id: 2, type: 'Library', amount: '₹2000', paid: 2000, date: '2025-07-05' },
      { id: 3, type: 'Transport', amount: '₹3000', paid: 3000, date: '2025-07-08' },
    ],
  },
  {
    id: 2,
    name: 'Siddarth',
    class: '1',
    section: 'A',
    email: 'siddarth@gmail.com',
    contact: '916456767647',
    totalFees: '₹10,000',
    paidDate: '—',
    dueDate: '2025-08-01',
    feeBreakdown: [
      { id: 1, type: 'Tuition', amount: '₹5000', paid: 0, date: '—' },
      { id: 2, type: 'Library', amount: '₹2000', paid: 1000, date: '2025-07-16' },
      { id: 3, type: 'Transport', amount: '₹3000', paid: 0, date: '—' },
    ],
  },
];

const computeFeeStatus = (breakdown) => {
  const totalAmount = breakdown.reduce(
    (sum, item) => sum + parseInt(item.amount.replace(/[^0-9]/g, '')),
    0
  );
  const totalPaid = breakdown.reduce((sum, item) => sum + (item.paid || 0), 0);
  if (totalPaid === 0) return 'Unpaid';
  if (totalPaid === totalAmount) return 'Paid';
  return 'Pending';
};

const getStatusColor = (status) => {
  if (status === 'Paid') return 'green';
  if (status === 'Pending') return 'orange';
  return 'red';
};

export default function ViewStudentFees() {
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleOpenDialog = (student) => setSelectedStudent(student);
  const handleCloseDialog = () => setSelectedStudent(null);

  const studentsWithStatus = studentData.map((student) => ({
    ...student,
    feeStatus: computeFeeStatus(student.feeBreakdown),
  }));

  const filteredStudents = studentsWithStatus.filter((student) =>
    (student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.id.toString().includes(search.toLowerCase())) &&
    (selectedClass ? student.class === selectedClass : true)
  );

const [feeCollectionList,setFeesCollectionList]=useState({})

  useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await API.get("/fees-collection-list");
      console.log(response.data.data);
      setFeesCollectionList(response.data.data); // this will now log the actual data
    } catch (error) {
      console.error("Failed to fetch fees:", error);
    }
  };

  fetchData();
}, []);


  return (
    <Box sx={{ px: 3, py: 4 }}>
      <Typography variant="h5" fontWeight="bold" mb={3}>
        View Student Fee Details
      </Typography>

      {/* Search & Filter */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <TextField
          variant="outlined"
          size="small"
          placeholder="Search by name or ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ maxWidth: 260 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Class</InputLabel>
          <Select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            label="Class"
          >
            <MenuItem value="">All</MenuItem>
            {[...new Set(studentData.map((s) => s.class))].map((cls) => (
              <MenuItem key={cls} value={cls}>
                Class {cls}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Student Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ backgroundColor: isDark ? '#2c2f3e' : 'rgba(247, 238, 238, 1)' }}>
            <TableRow>
              {['ID', 'Name', 'Class', 'Section', 'Email', 'Contact', 'Action'].map((head) => (
                <TableCell key={head}><b>{head}</b></TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredStudents.map((student) => (
              <TableRow key={student.id}>
                <TableCell>{student.id}</TableCell>
                <TableCell>{student.name}</TableCell>
                <TableCell>{student.class}</TableCell>
                <TableCell>{student.section}</TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>{student.contact}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    onClick={() => handleOpenDialog(student)}
                    startIcon={<Visibility />}
                    variant="contained"
                    sx={{
                      background: 'linear-gradient(to right, #6a3fb3, #bca7f3)',
                      color: '#fff',
                      borderRadius: 2,
                      fontWeight: 600,
                      '&:hover': {
                        background: 'linear-gradient(to right, #5b2eb1, #a495ec)',
                      },
                    }}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filteredStudents.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No matching records found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Student Fee Dialog */}
      <Dialog open={!!selectedStudent} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        {selectedStudent && (
          <>
            <DialogTitle
              sx={{
                background: 'linear-gradient(to right, #6a3fb3, #bca7f3)',
                color: '#fff',
                fontWeight: 'bold',
                textAlign: 'center',
                py: 2,
                fontSize: '1.6rem',
              }}
            >
              Student Fee Details
            </DialogTitle>

            <DialogContent dividers sx={{ backgroundColor: theme.palette.background.default }}>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {[['ID', selectedStudent.id], ['Name', selectedStudent.name], ['Class', selectedStudent.class], ['Section', selectedStudent.section], ['Email', selectedStudent.email], ['Contact', selectedStudent.contact]].map(([label, value], i) => (
                  <Grid item xs={12} sm={6} key={i}>
                    <Paper sx={{ p: 2, borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                      <Typography fontWeight={500}>{value}</Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              <Grid container spacing={2} sx={{ mt: 2 }}>
                {[
                  ['Total Fees', selectedStudent.totalFees],
                  ['Status', computeFeeStatus(selectedStudent.feeBreakdown)],
                  ['Paid Date', selectedStudent.paidDate],
                ].map(([label, value], i) => (
                  <Grid item xs={12} sm={6} key={i}>
                    <Paper sx={{ p: 2, borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary">{label}</Typography>
                      <Typography fontWeight={600} color={label === 'Status' ? getStatusColor(value) : 'text.primary'}>
                        {value}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}

                {/* Due Date with blinking Pay Now button */}
                <Grid item xs={12} sm={6}>
  <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
    {/* Due Date Box */}
    <Paper sx={{ p: 2, borderRadius: 2 }}>
      <Typography variant="caption" color="text.secondary">
        Due Date
      </Typography>
      <Typography fontWeight={600}>
        {selectedStudent.dueDate}
      </Typography>
    </Paper>

    {/* Pay Now Button - Responsive Margin Left */}
    {['Pending', 'Unpaid'].includes(computeFeeStatus(selectedStudent.feeBreakdown)) && (
      <Button
        variant="contained"
        sx={{
          animation: 'blinker 1s linear infinite',
          '@keyframes blinker': {
            '50%': { opacity: 0 },
          },
          background: 'linear-gradient(to right, #d32f2f, #f44336)',
          color: '#fff',
          fontWeight: 600,
          fontSize: '0.7rem',
          px: 2,
          height: '32px',
          borderRadius: 2,
          ml: { xs: 0, sm: 4, md: '100px' }, // 0 on xs, 32px on sm, 100px on md+
          mt: { xs: 2, sm: 0 }, // Top margin on mobile to avoid overlap
          '&:hover': {
            background: 'linear-gradient(to right, #b71c1c, #e53935)',
          },
        }}
        onClick={() => alert('Redirecting to fee payment...')}
      >
        Pay Now
      </Button>
    )}
  </Box>
</Grid>


              </Grid>

              {/* Fee Breakdown Table */}
              <Box mt={4}>
                <Typography fontWeight="bold" mb={2}>Fee Breakdown</Typography>
                <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead sx={{ backgroundColor: isDark ? '#2c2f3e' : '#f7eeee' }}>
                      <TableRow>
                        {['S.No', 'Type', 'Amount', 'Paid', 'Status', 'Date', 'Pending'].map((head) => (
                          <TableCell key={head}><b>{head}</b></TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedStudent.feeBreakdown.map((item, idx) => {
                        const amount = parseInt(item.amount.replace(/[^0-9]/g, ''));
                        const paid = item.paid || 0;
                        const pending = Math.max(amount - paid, 0);
                        const dynamicStatus = paid === amount ? 'Paid' : paid === 0 ? 'Unpaid' : 'Pending';
                        return (
                          <TableRow key={item.id}>
                            <TableCell>{idx + 1}</TableCell>
                            <TableCell>{item.type}</TableCell>
                            <TableCell>₹{amount}</TableCell>
                            <TableCell>₹{paid}</TableCell>
                            <TableCell sx={{ color: getStatusColor(dynamicStatus), fontWeight: 600 }}>{dynamicStatus}</TableCell>
                            <TableCell>{item.date}</TableCell>
                            <TableCell sx={{ color: 'gray', fontWeight: 600 }}>₹{pending}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box mt={2} textAlign="right">
                  <Typography variant="subtitle1" fontWeight={600}>
                    Total Due:{' '}
                    <span style={{ color: 'red' }}>
                      ₹{selectedStudent.feeBreakdown.reduce((acc, curr) => {
                        const amount = parseInt(curr.amount.replace(/[^0-9]/g, ''));
                        const paid = curr.paid || 0;
                        return acc + Math.max(amount - paid, 0);
                      }, 0)}
                    </span>
                  </Typography>
                </Box>
              </Box>
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'center', py: 2 }}>
              <Button
                onClick={handleCloseDialog}
                variant="contained"
                sx={{
                  background: 'linear-gradient(to right, #6a3fb3, #bca7f3)',
                  color: '#fff',
                  px: 4,
                  py: 1,
                  fontWeight: 600,
                  borderRadius: 2,
                }}
              >
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
