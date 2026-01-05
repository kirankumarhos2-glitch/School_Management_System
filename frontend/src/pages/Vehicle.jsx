// API
import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { keyframes } from "@mui/system";

const AddVehicle = () => {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";

  const [vehicleData, setVehicleData] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    VehicleNumber: "",
    VehicleModel: "",
    RegistrationNumber: "",
    DriverName: "",
    DriverContact: "",
    DriverLicence: "",
    MaxSeatingCapacity: "",
    DriverLicencePhoto: "",
    VehiclePhoto: "",
    Note: "",
  });

  useEffect(() => {
    fetchVehicles();
    fetchDrivers();
  }, []);

  // Fetch drivers dropdown data
  const fetchDrivers = async () => {
    try {
      const res = await API.get("/drivers");
      setDrivers(res.data);
    } catch (err) {
      console.error("Failed to fetch drivers:", err);
    }
  };

  // Fetch existing vehicles
  const fetchVehicles = async () => {
    try {
      const res = await API.get("/vehicles-list");
      setVehicleData(res.data);
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to load vehicle data.");
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // When driver changes → auto fetch contact
  const handleDriverChange = (e) => {
    const selectedDriverId = e.target.value;
    const selectedDriver = drivers.find((d) => d.id === selectedDriverId);

    setForm((prev) => ({
      ...prev,
      DriverName: selectedDriver?.name || "",
      DriverContact: selectedDriver?.contact || "",
    }));
  };

  // Add or update vehicle
  const handleAddOrUpdate = async () => {
    try {
      const fd = new FormData();
      fd.append("VehicleNumber", form.VehicleNumber);
      fd.append("VehicleModel", form.VehicleModel);
      fd.append("RegistrationNumber", form.RegistrationNumber);
      fd.append("DriverName", form.DriverName);
      fd.append("DriverContact", form.DriverContact);
      fd.append("DriverLicence", form.DriverLicence);
      fd.append("MaxSeatingCapacity", form.MaxSeatingCapacity);
      fd.append("Note", form.Note);

      if (form.DriverLicencePhoto instanceof File)
        fd.append("DriverLicencePhoto", form.DriverLicencePhoto);
      if (form.VehiclePhoto instanceof File)
        fd.append("VehiclePhoto", form.VehiclePhoto);

      let response;
      if (editId) {
        response = await API.post(`/update-vehicle/${editId}?_method=PUT`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await API.post("/add-vehicles", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }


      fetchVehicles();
      resetForm();
    } catch (err) {
      console.error(err);
      setErrorMessage("Error adding or updating vehicle.");
    }
  };

  const handleEdit = (vehicle) => {
    setEditId(vehicle.id);
    setForm({
      VehicleNumber: vehicle.vehicle_number || "",
      VehicleModel: vehicle.vehicle_model || "",
      RegistrationNumber: vehicle.registration_number || "",
      DriverName: vehicle.driver_name || "",
      DriverContact: vehicle.driver_contact || "",
      DriverLicence: vehicle.driver_licence || "",
      MaxSeatingCapacity: vehicle.max_seating_capacity || "",
      DriverLicencePhoto: "",
      VehiclePhoto: "",
      Note: vehicle.note || "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this vehicle?")) return;
    try {
      await API.delete(`/delete-vehicle/${id}`);
      fetchVehicles();
    } catch (err) {
      console.error(err);
      setErrorMessage("Failed to delete vehicle.");
    }
  };

  const resetForm = () => {
    setForm({
      VehicleNumber: "",
      VehicleModel: "",
      RegistrationNumber: "",
      DriverName: "",
      DriverContact: "",
      DriverLicence: "",
      MaxSeatingCapacity: "",
      DriverLicencePhoto: "",
      VehiclePhoto: "",
      Note: "",
    });
    setEditId(null);
  };

  const handleCloseSnackbar = () => setErrorMessage("");

  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  const outlinedFieldStyle = {
    fontFamily: "'Poppins', sans-serif",
    "& .MuiOutlinedInput-root": {
      borderRadius: "50px",
      "& fieldset": { borderColor: darkMode ? "#555" : "#7b1fa2" },
      "&:hover fieldset": { borderColor: "#7b1fa2" },
      "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
      backgroundColor: darkMode ? "#1c1c1e" : "#fff",
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#7b1fa2" },
  };

  return (
    <Box
      sx={{
        p: 1,
        fontFamily: "'Poppins', sans-serif",
        bgcolor: darkMode ? "rgba(13, 13, 13, 1)" : "",
        minHeight: "100vh",
      }}
    >
      <Paper
        sx={{
          p: 2,
          mb: 4,
          animation: `${fadeIn} 0.5s ease-in-out`,
          bgcolor: darkMode ? "rgba(0,0,0,1)" : "",
          width: "90%",
          maxWidth: 1000,
          mx: "auto",
        }}
        elevation={3}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: "bold",
            mb: 2,
            color: darkMode ? "#fff" : "#6a3fb3",
            textAlign: "center",
          }}
        >
          Vehicle Details
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Vehicle Number"
              name="VehicleNumber"
              value={form.VehicleNumber}
              onChange={handleChange}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Vehicle Model"
              name="VehicleModel"
              value={form.VehicleModel}
              onChange={handleChange}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Registration Number"
              name="RegistrationNumber"
              value={form.RegistrationNumber}
              onChange={handleChange}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
            />
          </Grid>

          {/* Driver Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <FormControl
              fullWidth
              size="small"
              sx={{
                ...outlinedFieldStyle,
                minWidth: 200, // 👈 ensures it stays wide before data loads
              }}
            >
              <InputLabel>Driver</InputLabel>
              <Select
                value={drivers.find((d) => d.name === form.DriverName)?.id || ""}
                onChange={handleDriverChange}
                label="Driver"
                displayEmpty
              >
                <MenuItem value="">
                  <em>Select Driver</em>
                </MenuItem>
                {drivers.map((driver) => (
                  <MenuItem key={driver.id} value={driver.id}>
                    {driver.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>


          {/* Auto-filled Driver Contact */}
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Driver Contact"
              name="DriverContact"
              value={form.DriverContact}
              onChange={handleChange}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
              InputProps={{ readOnly: true }}
            />
          </Grid>

          {/* Licence Number */}
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Driver Licence"
              name="DriverLicence"
              value={form.DriverLicence}
              onChange={handleChange}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <TextField
              label="Max Seating Capacity"
              name="MaxSeatingCapacity"
              value={form.MaxSeatingCapacity}
              onChange={handleChange}
              fullWidth
              size="small"
              sx={outlinedFieldStyle}
            />
          </Grid>

          {/* File Uploads */}
          <Grid item xs={12} sm={6}>
            <Button variant="outlined" component="label" fullWidth sx={outlinedFieldStyle}>
              Upload Driver Licence
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    DriverLicencePhoto: e.target.files[0],
                  }))
                }
              />
            </Button>
            {form.DriverLicencePhoto && (
              <Typography variant="caption">
                {form.DriverLicencePhoto.name}
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} sm={6}>
            <Button variant="outlined" component="label" fullWidth sx={outlinedFieldStyle}>
              Upload Vehicle Photo
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    VehiclePhoto: e.target.files[0],
                  }))
                }
              />
            </Button>
            {form.VehiclePhoto && (
              <Typography variant="caption">
                {form.VehiclePhoto.name}
              </Typography>
            )}
          </Grid>
        </Grid>

        <Box mt={3} display="flex" gap={2}>
          <Button
            variant="contained"
            onClick={handleAddOrUpdate}
            sx={{
              backgroundColor: "#162c99",
              "&:hover": { backgroundColor: "#162c99" },
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            {editId ? "Update" : "Add"}
          </Button>
          <Button variant="contained" onClick={resetForm}
           sx={{
              backgroundColor: "#162c99",
              "&:hover": { backgroundColor: "#162c99" },
              fontWeight: "bold",
              fontFamily: "'Poppins', sans-serif",
            }}
            >
            
            Cancel
          </Button>
        </Box>
      </Paper>

      {/* === VEHICLE TABLE === */}
<TableContainer component={Paper} sx={{ borderRadius: 2, mt: 3 }}>
  <Table>
    <TableHead sx={{ bgcolor: "#d4dcffff" }}>
      <TableRow>
        <TableCell align="center">S.No</TableCell>
        <TableCell>Vehicle Number</TableCell>
        <TableCell>Model</TableCell>
        <TableCell>Registration</TableCell>
        <TableCell>Driver</TableCell>
        <TableCell>Contact</TableCell>
        <TableCell>Licence</TableCell>
        <TableCell>Max Seats</TableCell>
        <TableCell>Driver Licence</TableCell>
        <TableCell>Vehicle Photo</TableCell>
        <TableCell>Actions</TableCell>
      </TableRow>
    </TableHead>

  <TableBody>
  {vehicleData.length > 0 ? (
    vehicleData.map((v, index) => (
      <TableRow key={v.id}>
        <TableCell align="center">{index + 1}</TableCell>
        <TableCell>{v.vehicle_number}</TableCell>
        <TableCell>{v.vehicle_model}</TableCell>
        <TableCell>{v.registration_number}</TableCell>
        <TableCell>{v.driver_name}</TableCell>
        <TableCell>{v.driver_contact}</TableCell>
        <TableCell>{v.driver_licence}</TableCell>
        <TableCell>{v.max_seating_capacity}</TableCell>

        {/* Driver Licence Photo */}
        <TableCell>
          {v.driver_licence_photo_url ? (
            <img
              src={v.driver_licence_photo_url}
              alt="Driver Licence"
              style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 4 }}
            />
          ) : (
            "N/A"
          )}
        </TableCell>

        {/* Vehicle Photo */}
        <TableCell>
          {v.vehicle_photo_url ? (
            <img
              src={v.vehicle_photo_url}
              alt="Vehicle"
              style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 4 }}
            />
          ) : (
            "N/A"
          )}
        </TableCell>

        <TableCell>
          <Button
            size="small"
            sx={{ mr: 1, bgcolor: "#3b82f6", color: "#fff", "&:hover": { bgcolor: "#2563eb" } }}
            onClick={() => handleEdit(v)}
          >
            Edit
          </Button>

          <Button
            size="small"
            color="error"
            onClick={() => handleDelete(v.id)}
            sx={{ color: "#fff", bgcolor: "#ef4444", "&:hover": { bgcolor: "#dc2626" } }}
          >
            Delete
          </Button>
        </TableCell>
      </TableRow>
    ))
  ) : (
    <TableRow>
      <TableCell colSpan={12} align="center">
        No data found
      </TableCell>
    </TableRow>
  )}
</TableBody>

  </Table>
</TableContainer>



      <Snackbar
        open={!!errorMessage}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity="error">{errorMessage}</Alert>
      </Snackbar>
    </Box>
  );
};

export default AddVehicle;
