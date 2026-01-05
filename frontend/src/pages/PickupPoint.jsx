import React, { useState, useCallback, useEffect } from "react";
import {
  Box,
  Typography,
  FormControl,
  TextField,
  Button,
  Snackbar,
  Alert,
  Paper,
  Table,
  TableHead,
  TableRow,
  MenuItem,
  TableCell,
  TableBody,
  Autocomplete,
  TableContainer,
  useTheme,
} from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import API from "../api";
import axios from 'axios';

// Fix default Leaflet marker icon URLs
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-shadow.png",
});

const defaultCenter = { lat: 12.3114, lng: 76.6394 }; // Center of Mysuru district

// Mysuru district polygon coordinates (approximate, replace with accurate boundary for production)
const mysuruPolygonCoords = [
  [12.555, 76.764],
  [12.589, 76.599],
  [12.492, 76.441],
  [12.263, 76.370],
  [12.073, 76.480],
  [11.986, 76.669],
  [12.079, 76.845],
  [12.293, 76.883],
];

// Point-in-polygon check using ray casting algorithm
function pointInPolygon(point, vs) {
  const x = point.lat,
    y = point.lng;

  let inside = false;
  for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
    const xi = vs[i][0],
      yi = vs[i][1];
    const xj = vs[j][0],
      yj = vs[j][1];

    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi + (yj - yi === 0 ? 1e-10 : 0)) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}

function LocationMarker({ position, onPositionChange, showError }) {
  const map = useMapEvents({
    click(e) {
      if (pointInPolygon(e.latlng, mysuruPolygonCoords)) {
        onPositionChange(e.latlng);
      } else {
        showError();
      }
    },
  });

  return position === null ? null : (
    <Marker
      position={position}
      draggable={true}
      eventHandlers={{
        dragend(e) {
          const latlng = e.target.getLatLng();
          if (pointInPolygon(latlng, mysuruPolygonCoords)) {
            onPositionChange(latlng);
          } else {
            showError();
            // Reset marker position to previous valid position
            e.target.setLatLng(position);
          }
        },
      }}
    />
  );
}

// Simple debounce hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const Transport = () => {
  const theme = useTheme();
  const [suggestions, setSuggestions] = useState([]);
  const isDark = theme.palette.mode === "dark";
  const [routes, setRoutes] = useState([]);
  const [formData, setFormData] = useState({
    pickupPoint: "",
    latitude: "",
    longitude: "",
    route_id: "",
  });
  const [records, setRecords] = useState([]);
  const [editId, setEditId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [polygonErrorOpen, setPolygonErrorOpen] = useState(false);

  const defaultBorderColor = isDark ? "#fff" : "#7b1fa2";

  // Debounced pickupPoint for geocoding
  const debouncedPickupPoint = useDebounce(formData.pickupPoint, 300);

const geocodeAddress = useCallback(async (address) => {
  if (!address.trim() || address.length < 3) {
    setSuggestions([]);
    return;
  }
  try {
    const viewbox = "75.9,12.7,77.2,11.6"; 
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=10&countrycodes=in&viewbox=${viewbox}&bounded=1`;

    const res = await fetch(url, {
      headers: { "User-Agent": "mysuru-transport-app" },
    });
    const data = await res.json();

    // 2. THE LOCAL FILTER
    // Only keep suggestions that pass our pointInPolygon test
    const filteredData = data.filter((item) => {
      const point = { lat: parseFloat(item.lat), lng: parseFloat(item.lon) };
      return pointInPolygon(point, mysuruPolygonCoords);
    });

    setSuggestions(filteredData); 
  } catch (error) {
    console.error("Geocoding error:", error);
  }
}, []);
const fetchRoutes = async () => {
  try {
    const response = await API.get("vehicleroutes"); // your endpoint
    if (response.data && response.data.routes) {
      setRoutes(response.data.routes); 
    }
  } catch (error) {
    console.error("Error fetching routes:", error);
  }
};

useEffect(() => {
  fetchRoutes();
}, []);


  // Reverse geocode lat/lng to get place name (pickup point)
  const reverseGeocode = useCallback(async (lat, lng) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "GreenwoodHigh-TransportModule/1.0(admin@school.com)",
          "Accept-Language": "en",
        },
      });
      if (!res.ok) throw new Error("Failed to fetch reverse geocode");
      const data = await res.json();
      if (data && data.display_name) {
        setFormData((prev) => ({
          ...prev,
          pickupPoint: data.display_name,
          latitude: lat.toString(),
          longitude: lng.toString(),
        }));
      } else {
        // If no display name found, just update lat/lng
        setFormData((prev) => ({
          ...prev,
          latitude: lat.toString(),
          longitude: lng.toString(),
        }));
      }
    } catch {
      // On failure, just update lat/lng without name
      setFormData((prev) => ({
        ...prev,
        latitude: lat.toString(),
        longitude: lng.toString(),
      }));
    }
  }, []);

  // Run geocode on debounced pickupPoint change except when editing lat/lng manually
  useEffect(() => {
    if (debouncedPickupPoint.trim() && suggestions.length === 0 && debouncedPickupPoint.length > 3) {
      geocodeAddress(debouncedPickupPoint);
    }
  }, [debouncedPickupPoint, geocodeAddress,suggestions.length]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ pickupPoint: "", latitude: "", longitude: "" });
    setEditId(null);
  };

  const handleSubmit = async () => {
  if (!formData.pickupPoint.trim()) {
    setSnackbar({
      open: true,
      message: "Please enter Pickup Point.",
      severity: "warning",
    });
    return;
  }

  if (!formData.route_id) {
  setSnackbar({
    open: true,
    message: "Please select a route.",
    severity: "warning",
  });
  return;
}


  if (!formData.latitude || !formData.longitude) {
    setSnackbar({
      open: true,
      message: "Latitude and Longitude are required.",
      severity: "warning",
    });
    return;
  }

  const point = {
    lat: parseFloat(formData.latitude),
    lng: parseFloat(formData.longitude),
  };

  // ✅ Ensure pickup point is inside Mysuru polygon
  if (!pointInPolygon(point, mysuruPolygonCoords)) {
    setSnackbar({
      open: true,
      message: "Pickup point must be inside Mysuru district.",
      severity: "error",
    });
    return;
  }

  try {
    if (editId) {

      await API.put(`pickup-point-update/${editId}`, {
        route_name: formData.route_id,
        pickup_point: formData.pickupPoint,
        latitude: formData.latitude,
        longitude: formData.longitude,
      });


      setSnackbar({
        open: true,
        message: "Pickup point updated successfully.",
        severity: "success",
      });
    } else {

      await API.post("add-pickup-points", {
        route_name: formData.route_id,
        pickup_point: formData.pickupPoint,
        latitude: formData.latitude,
        longitude: formData.longitude,
      });

      setSnackbar({
        open: true,
        message: "Pickup point added successfully.",
        severity: "success",
      });
    }
    fetchPickupPoints();
    resetForm();
  } catch (error) {
    console.error("Error saving pickup point:", error);
    setSnackbar({
      open: true,
      message: "Failed to save pickup point.",
      severity: "error",
    });
  }
};

const fetchPickupPoints = async () => {
  try {
    const response = await API.get("pickup-points"); // endpoint: GET /api/pickup-points
    if (response.data && Array.isArray(response.data)) {
      // Adjust keys if your Laravel response uses snake_case
      const formatted = response.data.map((item) => ({
        id: item.id,
        pickupPoint: item.pickup_point,
        latitude: item.latitude,
        longitude: item.longitude,
        name: item.name,
        route_id: item.route_id,
      }));
      setRecords(formatted);
    }
  } catch (error) {
    console.error("Error fetching pickup points:", error);
    setSnackbar({
      open: true,
      message: "Failed to fetch pickup points.",
      severity: "error",
    });
  }
};

useEffect(() => {
  fetchPickupPoints();
}, []);


  const handleEdit = (record) => {
    setFormData({
      route_id: record.route_id || "",
      pickupPoint: record.pickupPoint || "",
      latitude: record.latitude || "",
      longitude: record.longitude || "",
    });
    setEditId(record.id);
  };

const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this record?")) return;

  try {
    await API.delete(`pickup-point-delete/${id}`);
    setSnackbar({
      open: true,
      message: "Pickup point deleted successfully.",
      severity: "success",
    });
    fetchPickupPoints(); 
  } catch (error) {
    console.error("Error deleting pickup point:", error);
    setSnackbar({
      open: true,
      message: "Failed to delete pickup point.",
      severity: "error",
    });
  }
};

  const parsedLat = parseFloat(formData.latitude);
  const parsedLng = parseFloat(formData.longitude);
  const hasCoordinates =
    formData.latitude.trim() !== "" && formData.longitude.trim() !== "";

  const markerPosition = {
    lat: Number.isFinite(parsedLat) ? parsedLat : defaultCenter.lat,
    lng: Number.isFinite(parsedLng) ? parsedLng : defaultCenter.lng,
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setSnackbar({
        open: true,
        message: "Geolocation not supported.",
        severity: "warning",
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const point = { lat: latitude, lng: longitude };
        if (!pointInPolygon(point, mysuruPolygonCoords)) {
          setSnackbar({
            open: true,
            message: "Your location is outside Mysuru district.",
            severity: "error",
          });
          return;
        }
        reverseGeocode(latitude, longitude);
      },
      () =>
        setSnackbar({
          open: true,
          message: "Unable to retrieve your location.",
          severity: "error",
        })
    );
  };

  // Show polygon boundary error snackbar
  const showPolygonError = () => {
    setPolygonErrorOpen(true);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: isDark ? "#000" : "#f0f2f5",
        p: 2,
      }}
    >
      {/* Form Card */}
      <Box
        sx={{
          width: { xs: "100%", sm: 420, md: 480 },
          border: `1px solid ${isDark ? theme.palette.divider : "#E0E0E0"}`,
          borderRadius: 3,
          overflow: "hidden",
          backgroundColor: isDark ? theme.palette.background.paper : "#f9f9ff",
          boxShadow: isDark ? "0 0 10px rgba(0,0,0,0.5)" : 3,
          mb: 4,
        }}
      >
        <Box
          sx={{ backgroundColor: "#B197FC", py: 1.5, textAlign: "center" }}
        >
          <Typography
            variant="h6"
            sx={{ color: "#fff", fontWeight: 600, fontSize: "1.1rem" }}
          >
            {editId ? "Edit Pickup Point" : "Add Pickup Point"}
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <FormControl
            fullWidth
            sx={{
              mb: 2,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark
                  ? theme.palette.background.default
                  : "#fff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                height: 42,
              },
            }}
          >
            <TextField
              select
              name="route_id"
              label="Select Route"
              value={formData.route_id || ""}
              onChange={handleChange}
              InputProps={{
                style: { fontFamily: "Poppins, sans-serif", height: 42 },
              }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-15%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
            >
              <MenuItem value="">-- Select Route --</MenuItem>
              {routes.map((r) => (
                <MenuItem key={r.id} value={r.id}>
                  {r.name}
                </MenuItem>
              ))}
            </TextField>
          </FormControl>

          <FormControl
  fullWidth
  sx={{
    mb: 1,
    "& .MuiOutlinedInput-root": {
      borderRadius: "30px",
      backgroundColor: isDark ? theme.palette.background.default : "#fff",
      "& fieldset": { borderColor: defaultBorderColor },
      height: 42,
    },
  }}
>
    <Autocomplete
  freeSolo
  options={suggestions}
  // This line ensures the text box updates when reverseGeocode finishes
  value={formData.pickupPoint || ""}
  // This line ensures the display matches the state perfectly
  inputValue={formData.pickupPoint || ""}
  
  getOptionLabel={(option) => (typeof option === "string" ? option : option.display_name)}
  
  onInputChange={(event, newInputValue, reason) => {
    // We only trigger geocoding if the user is physically typing
    setFormData((prev) => ({ ...prev, pickupPoint: newInputValue }));
    if (newInputValue === "") setSuggestions([]);
  }}
  
  onChange={(event, newValue) => {
    if (newValue && typeof newValue !== "string") {
      const point = { lat: parseFloat(newValue.lat), lng: parseFloat(newValue.lon) };
      if (pointInPolygon(point, mysuruPolygonCoords)) {
        setFormData((prev) => ({
          ...prev,
          pickupPoint: newValue.display_name,
          latitude: newValue.lat,
          longitude: newValue.lon,
        }));
        setSuggestions([]); 
      }
    }
  }}
  renderInput={(params) => (
    <TextField
      {...params}
      label="Search Pickup Point"
      InputLabelProps={{
        sx: { fontFamily: "Poppins, sans-serif", top: "-15%" },
      }}
    />
  )}
/>

  {/* <Autocomplete
    freeSolo
    options={suggestions}
    getOptionLabel={(option) => (typeof option === "string" ? option : option.display_name)}
    onInputChange={(event, newInputValue) => {
      // This updates the text as you type
      setFormData((prev) => ({ ...prev, pickupPoint: newInputValue }));
      if (newInputValue === "") setSuggestions([]);
    }}
    onChange={(event, newValue) => {
      if (newValue && typeof newValue !== "string") {
        const point = { lat: parseFloat(newValue.lat), lng: parseFloat(newValue.lon) };
        
        // Validate against the Mysuru Polygon
        if (pointInPolygon(point, mysuruPolygonCoords)) {
          setFormData((prev) => ({
            ...prev,
            pickupPoint: newValue.display_name,
            latitude: newValue.lat,
            longitude: newValue.lon,
          }));
          setSuggestions([]); // Clear suggestions after picking
        } else {
          setSnackbar({
            open: true,
            message: "Location is outside Mysuru district boundary.",
            severity: "error",
          });
        }
      }
    }}
    renderInput={(params) => (
      <TextField
        {...params}
        label="Search Pickup Point"
        InputLabelProps={{
          sx: { fontFamily: "Poppins, sans-serif", top: "-15%" },
        }}
      />
    )}
  /> */}
</FormControl>

          {/* <FormControl
            fullWidth
            sx={{
              mb: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                top: 5,
                backgroundColor: isDark
                  ? theme.palette.background.default
                  : "#fff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
                height: 42,
              },
            }}
          >
            <TextField
              name="pickupPoint"
              label="Pickup Point"
              fullWidth
              variant="outlined"
              value={formData.pickupPoint}
              onChange={handleChange}
              InputProps={{
                style: { fontFamily: "Poppins, sans-serif", height: 42 },
              }}
              InputLabelProps={{
                sx: {
                  fontFamily: "Poppins, sans-serif",
                  top: "-15%",
                  "&.Mui-focused": { color: "#7b1fa2" },
                },
              }}
              sx={{
                mb: 0,
                "& .MuiOutlinedInput-root": { borderRadius: "30px" },
                "& .MuiInputBase-input": { py: 0.5 },
              }}
            />
          </FormControl> */}

          {/* Leaflet Map picker with CartoDB Positron tiles and Mysuru polygon */}
          <Box
            sx={{ mb: 2, height: 260, borderRadius: 2, overflow: "hidden" }}
          >
            <MapContainer
              center={markerPosition}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {/* Draw Mysuru district polygon */}
              <Polygon
                pathOptions={{
                  color: "#1976d2",
                  fillColor: "#1976d2",
                  fillOpacity: 0.2,
                }}
                positions={mysuruPolygonCoords}
              />
              <LocationMarker
                position={hasCoordinates ? markerPosition : defaultCenter}
                onPositionChange={(latlng) => {
                  if (pointInPolygon(latlng, mysuruPolygonCoords)) {
                    reverseGeocode(latlng.lat, latlng.lng);
                  } else {
                    showPolygonError();
                  }
                }}
                showError={showPolygonError}
              />
            </MapContainer>
          </Box>

          <Box
            display="flex"
            gap={1}
            mt={1}
            justifyContent="flex-end"
          >
            <Button
              size="small"
              variant="contained"
              onClick={resetForm}
              sx={{ borderRadius: 2, textTransform: "none" }}
            >
              Reset
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={useCurrentLocation}
              sx={{ borderRadius: 2, textTransform: "none" }}
            >
              Use Current Location
            </Button>
          </Box>

          <TextField
            name="latitude"
            label="Latitude"
            fullWidth
            variant="outlined"
            value={formData.latitude}
            onChange={handleChange}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}
            InputLabelProps={{
              sx: {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark
                  ? theme.palette.background.default
                  : "#fff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
              "& .MuiInputBase-input": { py: 0.5 },
            }}
          />

          <TextField
            name="longitude"
            label="Longitude"
            fullWidth
            variant="outlined"
            value={formData.longitude}
            onChange={handleChange}
            InputProps={{
              style: { fontFamily: "Poppins, sans-serif", height: 42 },
            }}
            InputLabelProps={{
              sx: {
                fontFamily: "Poppins, sans-serif",
                top: "-15%",
                "&.Mui-focused": { color: "#7b1fa2" },
              },
            }}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: "30px",
                backgroundColor: isDark
                  ? theme.palette.background.default
                  : "#fff",
                "& fieldset": { borderColor: defaultBorderColor },
                "&:hover fieldset": { borderColor: "#7b1fa2" },
                "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
              },
              "& .MuiInputBase-input": { py: 0.5 },
            }}
          />

          <Box display="flex" justifyContent="center" gap={2}>
            <Button
              variant="contained"
              onClick={resetForm}
              sx={{
                backgroundColor: "#FF8C42",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
              }}
            >
              Reset
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                background: isDark
                  ? "linear-gradient(135deg, #6d70f9, #4a47e0)"
                  : "#6d70f9",
                textTransform: "none",
                px: 4,
                borderRadius: 2,
                fontWeight: 600,
              }}
            >
              {editId ? "Update" : "Add"}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Table Section */}
      <Paper
        elevation={3}
        sx={{
          p: 2,
          borderRadius: 3,
          backgroundColor: isDark ? "#121212" : "#ffffff",
          width: { xs: "100%", sm: "100%"},
        }}
      >
        <TableContainer sx={{ borderRadius: 2 }}>
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              textAlign: "center",
              fontWeight: 600,
              color: isDark ? "#fff" : "#333",
            }}
          >
            Pickup Point Details
          </Typography>

          <Table
            sx={{
              fullWidth: 800,
              "& thead th": {
                backgroundColor: isDark
                  ? "#2c2f3e"
                  : "rgba(244, 240, 255, 1)",
                fontWeight: "bold",
                padding: "6px 8px",
                borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                whiteSpace: "nowrap",
              },
              "& tbody td": {
                padding: "6px 8px",
                backgroundColor: isDark ? " #1d1d20ff" : "",
                borderRight: `1px solid ${isDark ? "#444" : "#ddd"}`,
                fontSize: "0.95rem",
                whiteSpace: "nowrap",
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Route Name</TableCell>
                <TableCell>Pickup Point</TableCell>
                <TableCell>Latitude</TableCell>
                <TableCell>Longitude</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No records yet.
                  </TableCell>
                </TableRow>
              ) : (
                records.map((row, index) => (
                  <TableRow key={row.id || index}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.pickupPoint}</TableCell>
                    <TableCell>{row.latitude}</TableCell>
                    <TableCell>{row.longitude}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="contained"
                        // startIcon={<Edit />}
                        sx={{
                          mr: 1,
                          bgcolor: "#162c99",
                          "&:hover": { bgcolor: "#2563eb" },
                        }}
                        onClick={() => handleEdit(row)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        // startIcon={<Delete />}
                        sx={{
                          bgcolor: "#ef4444",
                          "&:hover": { bgcolor: "#dc2626" },
                        }}
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Polygon boundary error snackbar */}
      <Snackbar
        open={polygonErrorOpen}
        autoHideDuration={3000}
        onClose={() => setPolygonErrorOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setPolygonErrorOpen(false)}
          severity="error"
          variant="filled"
        >
          Pickup point must be inside Mysuru district boundary!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Transport;