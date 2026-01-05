import React, { useEffect, useState } from "react";
import API from "../api";
import {
  Box,
  CssBaseline,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  TextField,
  MenuItem,
  useTheme,
  Typography,
  IconButton,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Button,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Snackbar, Alert } from "@mui/material";


const VehicleAssign = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const [routesOptions, setRoutesOptions] = useState([]);
  const [vehiclesOptions, setVehiclesOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState("");
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [allRecords, setAllRecords] = useState([]);
  const [routeError, setRouteError] = useState(false);
  const [vehicleError, setVehicleError] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editIndex, setEditIndex] = useState(null);
  const muiTheme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDark ? "dark" : "light",
          primary: { main: "#6a3fb3" },
          secondary: { main: "#bca7f3" },
        },
        typography: { fontFamily: '"Poppins", sans-serif', fontSize: 13 },
      }),
    [isDark]
  );
const [snackbar, setSnackbar] = useState({
  open: false,
  message: "",
  severity: "success",
});

const handleCloseSnackbar = () => {
  setSnackbar({ ...snackbar, open: false });
};


  // Fetch routes from backend
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const response = await API.get(`/vehicleroutes`);
        setRoutesOptions(response.data.routes || []);
      } catch (err) {
        console.error("Error fetching routes", err);
      }
    };
    fetchRoutes();
  }, []);

  // Fetch vehicles from backend
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await API.get(`/vehicles`);
        setVehiclesOptions(response.data.vehicle || []);
      } catch (err) {
        console.error("Error fetching vehicles", err);
      }
    };
    fetchVehicles();
  }, []);


// 🔁 Fetch all vehicle assignments
const fetchAssignments = async () => {
  try {
    const res = await API.get("/vehicle-assign-list");
    setAllRecords(res.data.assignments || []);
  } catch (err) {
    console.error("Error fetching assignments", err);
  }
};

// Fetch assignments on first load
useEffect(() => {
  fetchAssignments();
}, []);

  // Handle vehicle checkbox change
  const handleVehicleCheck = (vehicleNumber) => {
    setSelectedVehicles((prev) =>
      prev.includes(vehicleNumber)
        ? prev.filter((v) => v !== vehicleNumber)
        : [...prev, vehicleNumber]
    );
  };

const handleSave = async () => {
  setRouteError(false);
  setVehicleError(false);

  if (!selectedRoute) {
    setRouteError(true);
    return;
  }
  if (selectedVehicles.length === 0) {
    setVehicleError(true);
    return;
  }

  try {
    const payload = {
      route_id: selectedRoute,
      vehicle_numbers: selectedVehicles,
    };

    const res = editId
      ? await API.put(`/update-vehicle-assign/${editId}`, payload)
      : await API.post("/vehicle-assign", payload);

    if (res.data.success) {
      // Success message
      setSnackbar({
        open: true,
        message: editId
          ? "Vehicle assignment updated successfully!"
          : "Vehicle assigned successfully!",
        severity: "success",
      });

      // Refresh the table
      await fetchAssignments();

      // Reset form
      setSelectedRoute("");
      setSelectedVehicles([]);
      setEditId(null);
      setEditIndex(null);
    } else {
      // Backend returned success: false (warning)
      setSnackbar({
        open: true,
        message: res.data.message || "Some vehicles are already assigned",
        severity: "warning",
      });
    }
  } catch (err) {
    console.error("Error saving assignment", err);

    // Network / server error
    const errorMessage = err.response?.data?.message || "Something went wrong!";
    setSnackbar({
      open: true,
      message: errorMessage,
      severity: "error",
    });
  }
};



const handleEdit = (routeName, vehicles) => {
  if (!vehicles || vehicles.length === 0) return;

  const route = routesOptions.find((r) => r.name === routeName);
  if (!route) return;

  const vehicleNumbers = vehicles.map(v => String(v.vehicleNumber || v.vehicle_number));
  const firstId = vehicles[0]?.id || null;

  setSelectedRoute(Number(route.id));
  setSelectedVehicles(vehicleNumbers);
  setEditId(firstId);
  setEditIndex(firstId);
};


console.log("routesOptions:", routesOptions);
console.log("selectedRoute:", selectedRoute);

// const groupedData = allRecords.reduce((acc, record) => {
//   if (!acc[record.routeName]) acc[record.routeName] = [];
//   acc[record.routeName].push(record);
//   return acc;
// }, {});


const groupedData = allRecords.reduce((acc, record) => {
  if (!acc[record.routeId]) acc[record.routeId] = { routeName: record.routeName, vehicles: [] };
  acc[record.routeId].vehicles.push(record);
  return acc;
}, {});


const handleDelete = async (routeId) => {
  if (!window.confirm("Are you sure you want to delete this vehicle assignment?")) return;

  try {
    const res = await API.delete(`/delete-vehicle-assign/${routeId}`);
    if (res.data.success) {
      // Remove deleted route from state
      setAllRecords((prev) =>
        prev.filter((record) => record.routeId !== Number(routeId))
      );

      // Show success message
      setSnackbar({
        open: true,
        message: "Vehicle assignment deleted successfully!",
        severity: "success",
      });
    } else {
      setSnackbar({
        open: true,
        message: res.data.message || "Failed to delete assignment",
        severity: "warning",
      });
    }
  } catch (err) {
    console.error("Error deleting assignment", err);
    setSnackbar({
      open: true,
      message: err.response?.data?.message || "Something went wrong!",
      severity: "error",
    });
  }
};

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Box
        display="flex"
        gap={3}
        p={{ xs: 1, md: 2 }}
        flexDirection={{ xs: "column", md: "row" }}
      >
        {/* Left side form */}
        <Box
          flex="1"
          component={Paper}
          p={2}
          borderRadius={2}
          maxWidth={320}
          minWidth={280}
        >
          <Typography variant="h6" mb={2}>
            Assign Vehicle On Route
          </Typography>
          <Box mb={2}>
            <TextField
              select
              label="Route *"
              fullWidth
              size="small"
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              error={routeError}
              helperText={routeError ? "The Route field is required." : ""}
            >
              <MenuItem value="">Select</MenuItem>
              {routesOptions.map((route) => (
                <MenuItem key={route.id} value={route.id}>
                  {route.name}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <Typography variant="subtitle2" mb={1}>
            Vehicle *
          </Typography>
          <FormGroup sx={{ maxHeight: 180, overflowY: "auto", mb: 2 }}>
            {vehiclesOptions.length > 0 ? (
              vehiclesOptions.map((vehicle) => (
                <FormControlLabel
                  key={vehicle.vehicle_number}
                  control={
                    <Checkbox
                      checked={selectedVehicles.includes(String(vehicle.vehicle_number))}
                      onChange={() => handleVehicleCheck(String(vehicle.vehicle_number))}
                      size="small"
                    />

                  }
                  label={vehicle.vehicle_number}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No vehicles found.
              </Typography>
            )}
          </FormGroup>

          {vehicleError && (
            <Typography
              sx={{ color: "error.main", fontSize: 12, mb: 2 }}
              component="div"
            >
              Please select at least one vehicle.
            </Typography>
          )}

          <Box mt={2} textAlign="right">
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={!selectedRoute || selectedVehicles.length === 0}
            >
              {editIndex !== null ? "Update" : "Save"}
            </Button>
          </Box>
        </Box>

        {/* Right side table */}
        <Box flex="2" component={Paper} p={2} borderRadius={2}>
          <Typography variant="h6" mb={2}>
            Vehicle Route List
          </Typography>

          <TextField
            size="small"
            placeholder="Search..."
            sx={{ mb: 2, maxWidth: 300 }}
            fullWidth={false}
            onChange={() => {
             
            }}
          />

          <TableContainer>
            <Table
              sx={{
                minWidth: 600,
                "& thead th": {
                  backgroundColor: isDark ? "#2c2f3e" : "rgba(244, 240, 255, 1)",
                  fontWeight: "bold",
                  padding: "6px 10px",
                  borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                  whiteSpace: "nowrap",
                },
                "& tbody td": {
                  padding: "6px 10px",
                  backgroundColor: isDark ? "#1d1d20ff" : "",
                  borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                  fontSize: "0.85rem",
                  whiteSpace: "nowrap",
                  verticalAlign: "top",
                },
                "& tbody tr": {
                  borderBottom: `1px solid ${isDark ? "#444" : "#ddd"}`,
                },
              }}
              size="small"
            >
              <TableHead>
                <TableRow>
                  <TableCell align="center">S.No</TableCell>
                  <TableCell>Route</TableCell>
                  <TableCell>Vehicles</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
           {Object.keys(groupedData).length > 0 ? (
  Object.entries(groupedData).map(([routeId, group], index) => (
    <TableRow key={routeId}>
      <TableCell align="center">{index + 1}</TableCell>
      <TableCell sx={{ fontWeight: 600 }}>{group.routeName}</TableCell>
      <TableCell sx={{ fontWeight: 600 }}>
        {group.vehicles.map((v, i) => (
          <Box key={i}>{v.vehicleNumber}</Box>
        ))}
      </TableCell>
      <TableCell align="center">
        <Button
          size="small"
          variant="contained"
          onClick={() => handleEdit(group.routeName, group.vehicles)}
          sx={{
            mr: 1,
            bgcolor: "#162c99",
            color: "#fff",
            textTransform: "none",
            "&:hover": { bgcolor: "#2563eb" },
          }}
        >
          Edit
        </Button>

        <Button
          size="small"
          variant="contained"
          onClick={() => handleDelete(routeId)} // ✅ pass ID, not name
          sx={{
            bgcolor: "#ef4444",
            color: "#fff",
            textTransform: "none",
            "&:hover": { bgcolor: "#dc2626" },
          }}
        >
          Delete
        </Button>
      </TableCell>
    </TableRow>
  ))
) : (
  <TableRow>
    <TableCell colSpan={4} align="center">
      No data found
    </TableCell>
  </TableRow>
)}

              </TableBody>


            </Table>
          </TableContainer>


          <Box mt={1} fontSize="0.75rem" color="text.secondary">
            Records: 1 to {allRecords.length} of {allRecords.length}
          </Box>
        </Box>
      </Box>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

    </ThemeProvider>
  );
};

export default VehicleAssign;