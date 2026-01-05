import React, { useState } from "react";
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  TablePagination,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

export default function PeriodManagement() {
  const [periods, setPeriods] = useState([
    { id: 1, start: "9:00 Am", end: "10:00 Am" },
    { id: 2, start: "10:00 Am", end: "11:00 Am" },
    { id: 3, start: "11:00 Am", end: "11:15 Am" },
    { id: 4, start: "11:15 Am", end: "12:15 Pm" },
    { id: 5, start: "12:15 Pm", end: "1:15 Pm" },
  ]);

  const [periodName, setPeriodName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleAdd = () => {
    if (periodName && startTime && endTime) {
      setPeriods([
        ...periods,
        { id: periods.length + 1, start: startTime, end: endTime },
      ]);
      setPeriodName("");
      setStartTime("");
      setEndTime("");
    }
  };

  const handleDelete = (id) => {
    setPeriods(periods.filter((p) => p.id !== id));
  };

  const filteredData = periods.filter(
    (p) =>
      p.start.toLowerCase().includes(search.toLowerCase()) ||
      p.end.toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search)
  );

  const fontStyle = {
    fontFamily: "'Inter', 'Segoe UI', Roboto, Arial, sans-serif",
  };

  return (
    <Box p={{ xs: 2, sm: 3 }} sx={fontStyle}>
      {/* Header Button */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          sx={{
            backgroundColor: "#4B7BEC",
            textTransform: "none",
            borderRadius: 1.5,
            px: { xs: 2, sm: 4 },
            height: 40,
            "&:hover": { backgroundColor: "#3867d6" },
            ...fontStyle,
          }}
        >
          Add Period
        </Button>
      </Box>

      {/* Add Period Form */}
      <Grid container spacing={2} mb={3}>
        {[
          {
            label: "Period",
            value: periodName,
            onChange: setPeriodName,
          },
          {
            label: "Start Time",
            value: startTime,
            onChange: setStartTime,
          },
          {
            label: "End Time",
            value: endTime,
            onChange: setEndTime,
          },
        ].map((field, index) => (
          <Grid item xs={12} sm={4} md={3} lg={3} key={index}>
            <TextField
              fullWidth
              label={field.label}
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              variant="outlined"
              sx={{
                "& .MuiInputBase-root": {
                  height: 40,
                  fontSize: "0.9rem",
                  ...fontStyle,
                },
                "& .MuiInputLabel-root": {
                  transform: "translate(14px, 10px) scale(1)",
                  ...fontStyle,
                },
                "& .MuiInputLabel-shrink": {
                  transform: "translate(14px, -9px) scale(0.75)",
                },
                "& input": {
                  padding: "8px 14px",
                },
              }}
            />
          </Grid>
        ))}

        <Grid
          item
          xs={12}
          sm={12}
          md={3}
          lg={3}
          display="flex"
          alignItems="center"
        >
          <Button
            variant="contained"
            onClick={handleAdd}
            sx={{
              backgroundColor: "#4B7BEC",
              textTransform: "none",
              borderRadius: 1.5,
              px: 3,
              height: 40,
              width: { xs: "100%", sm: "auto" },
              "&:hover": { backgroundColor: "#3867d6" },
              ...fontStyle,
            }}
          >
            Add
          </Button>
        </Grid>
      </Grid>

      {/* Table Header */}
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, ...fontStyle }}>
        View Period
      </Typography>

      {/* Search Bar */}
      <TextField
        fullWidth
        placeholder="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{
          mb: 2,
          "& .MuiInputBase-root": {
            height: 40,
            fontSize: "0.9rem",
            ...fontStyle,
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "text.secondary" }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Data Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 1 }}>
        <Table sx={fontStyle}>
          <TableHead sx={{ backgroundColor: "#f9f9f9" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, ...fontStyle }}>
                Period Number
              </TableCell>
              <TableCell sx={{ fontWeight: 600, ...fontStyle }}>
                Start Time
              </TableCell>
              <TableCell sx={{ fontWeight: 600, ...fontStyle }}>
                End Time
              </TableCell>
              <TableCell sx={{ fontWeight: 600, ...fontStyle }}>
                Action
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.start}</TableCell>
                    <TableCell>{row.end}</TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        size="small"
                        sx={{
                          backgroundColor: "#8E44AD",
                          textTransform: "none",
                          mr: 1,
                          height: 30,
                          "&:hover": { backgroundColor: "#732d91" },
                          ...fontStyle,
                        }}
                      >
                        EDIT
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        sx={{
                          backgroundColor: "#E74C3C",
                          textTransform: "none",
                          height: 30,
                          "&:hover": { backgroundColor: "#c0392b" },
                          ...fontStyle,
                        }}
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No periods found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          sx={fontStyle}
        />
      </TableContainer>
    </Box>
  );
}
