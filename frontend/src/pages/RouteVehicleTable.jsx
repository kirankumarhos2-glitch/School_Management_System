import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Snackbar,
  Alert,
  Button,
} from "@mui/material";
import API from "../api"; // Your Axios instance

const RouteVehicleTable = () => {
  const [routes, setRoutes] = useState([]);
  const [error, setError] = useState("");

  // Fetch routes, their pickup points, and assigned vehicles
  useEffect(() => {
    fetchRouteVehicleData();
  }, []);

  const fetchRouteVehicleData = async () => {
    try {
      const res = await API.get("/route-vehicle-list"); // Backend API endpoint
      setRoutes(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch route and vehicle data");
    }
  };

  const handleCloseSnackbar = () => setError("");

  return (
    <Box
      sx={{
        p: 2,
        fontFamily: "'Poppins', sans-serif",
        bgcolor: "rgba(245,245,255,0.5)",
        minHeight: "100vh",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          mb: 2,
          fontWeight: "bold",
          color: "#7b1fa2",
          textAlign: "center",
        }}
      >
        {/* Route & Vehicle Assignment */}
      </Typography>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: "#d6c9f8ff" }}>
            <TableRow>
              <TableCell sx={{ color: "#000", fontWeight: "bold" }}>Route Name</TableCell>
              <TableCell sx={{ color: "#000", fontWeight: "bold" }}>Pickup Points</TableCell>
              <TableCell sx={{ color: "#000", fontWeight: "bold" }}>Vehicle Assigned</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {routes.length > 0 ? (
              routes.map((route) => (
                <TableRow key={route.id}>
                  <TableCell>{route.route_name}</TableCell>

                  {/* Pickup Points */}
                  <TableCell>
                    {route.pickup_points && route.pickup_points.length > 0 ? (
                      <ul style={{ margin: 0, paddingLeft: "20px" }}>
                        {route.pickup_points.map((point, idx) => (
                          <li key={idx}>{point}</li>
                        ))}
                      </ul>
                    ) : (
                      <Typography variant="body2" color="textSecondary">
                        No pickup points
                      </Typography>
                    )}
                  </TableCell>

                  {/* Vehicles */}
                  <TableCell>
                    {route.vehicle_number && route.vehicle_number.length > 0 ? (
                      <ul style={{ margin: 0, paddingLeft: "20px" }}>
                        {route.vehicle_number.map((vehicle, idx) => (
                          <li key={idx}>{vehicle}</li>
                        ))}
                      </ul>
                    ) : (
                      <Typography variant="body2" color="textSecondary">
                        Not Assigned
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  No data available
                </TableCell>
              </TableRow>
            )}
          </TableBody>


        </Table>
      </TableContainer>

      <Snackbar
        open={!!error}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity="error">{error}</Alert>
      </Snackbar>
    </Box>
  );
};

export default RouteVehicleTable;
