import React, { useState, useEffect } from "react";
import API from "../api";
import {
  Box, Button, Card, CardContent, Typography, Grid, Stack,
  useTheme, Dialog, DialogTitle, DialogContent, DialogActions, IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { AiOutlinePlus } from "react-icons/ai";
import { PieChart, Pie, Cell } from "recharts";
import { useNavigate } from "react-router-dom";
// import axios from "axios";

const boyColor = "#6C63FF";
const girlColor = "#F5B301";
const trackColor = "#EAEAEA";

export default function ClassSectionCards() {
  const theme = useTheme();
  const navigate = useNavigate();

  const [classesData, setClassesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userRole = Number(userData.role); // 0=Admin, 2=Teacher

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError("");

        let res;
        if (userRole === 2) {
          // ✅ TEACHER: Fetch Assigned Classes
          console.log("Fetching Teacher Classes...");
          res = await API.post("/teacher-my-classes", { teacher_id: userData.id });
        } else {
          // ✅ ADMIN: Fetch All Classes
          res = await API.get("/classes-stats");
        }

        const arr = Array.isArray(res.data.data) ? res.data.data : [];

        if (!cancelled) setClassesData(arr);

      } catch (err) {
        if (!cancelled) {
          console.error("Error fetching class stats:", err);
          setError("Failed to load classes");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, []);


  // Delete dialog states (local-only demo)
  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);

  const handleOpenConfirm = (index) => {
    setDeleteIndex(index);
    setOpenConfirm(true);
  };
const handleConfirmDelete = async () => {
  if (deleteIndex !== null) {
    try {
      // Get the class object to delete
      const classToDelete = classesData[deleteIndex];

      // Call backend API with the class ID
      await API.delete(`/classes-delete/${classToDelete.id}`);

      // Update state after successful deletion
      setClassesData((prev) => prev.filter((_, i) => i !== deleteIndex));
    } catch (error) {
      console.error("Failed to delete class:", error);
      // Optional: show user notification (toast/snackbar)
    }
  }

  // Close confirm dialog regardless
  setOpenConfirm(false);
  setDeleteIndex(null);
};
  const handleCancelDelete = () => {
    setOpenConfirm(false);
    setDeleteIndex(null);
  };

  if (loading) return <Box sx={{ p: 3 }}>Loading…</Box>;
  if (error) return <Box sx={{ p: 3, color: "error.main" }}>{error}</Box>;

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        bgcolor: theme.palette.mode === "dark" ? theme.palette.background.default : "#F5F3FE",
        minHeight: "100vh",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Add New Button */}

       {userRole !== 2 && (
      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Button
          variant="contained"
          startIcon={<AiOutlinePlus />}
          sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
          onClick={() => navigate("/AddNewClassForm")}
        >
          Add New
        </Button>
      </Box>
       )}

      {/* Cards */}
      <Box
        sx={{
          bgcolor: theme.palette.mode === "dark" ? theme.palette.background.paper : "#e9eaedff",
          borderRadius: "16px",
          p: { xs: 2, sm: 3 },
          border: theme.palette.mode === "dark" ? "1px solid rgba(255,255,255,0.1)" : "1px solid #E0E0E0",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Grid container spacing={3} justifyContent="center">
          {classesData.map((item, index) => {
            const boys = Number(item.boys ?? 0);
            const girls = Number(item.girls ?? 0);
            const total = Number(item.total ?? (boys + girls));
            const boysPercent = total > 0 ? Math.round((boys / total) * 100) : 0;
            const girlsPercent = total > 0 ? Math.round((girls / total) * 100) : 0;

            return (
              <Grid item xs={6} sm={6} md={4} lg={3} key={item.id ?? index}>
                <Card
                  sx={{
                    width: { xs: "100%", sm: "100%", md: 275 },
                    borderRadius: "20px",
                    border: theme.palette.mode === "dark" ? "1px solid rgba(255,255,255,0.1)" : "1px solid #eee",
                    boxShadow: "12px 12px 12px 18px rgba(49, 6, 53, 0.05)",
                    bgcolor: theme.palette.background.paper,
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-around">
                      {/* Class */}
                      <Box textAlign="center">
                        <Typography
                          sx={{ bgcolor: "#DFD5FF", px: 1.2, py: 0.3, borderRadius: "6px", fontSize: "0.7rem", fontWeight: 500, color: boyColor, mb: 0.3 }}
                        >
                          Class
                        </Typography>
                        <Typography fontWeight={600} fontSize="0.9rem">{item.class || "-"}</Typography>

                        <PieChart width={70} height={70}>
                          <Pie
                            data={[{ value: boysPercent }, { value: 100 - boysPercent }]}
                            innerRadius={23} outerRadius={30} dataKey="value" startAngle={90} endAngle={-270}
                          >
                            <Cell fill={boyColor} />
                            <Cell fill={trackColor} />
                          </Pie>
                          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="bold" fill={boyColor}>
                            {boysPercent}%
                          </text>
                        </PieChart>
                      </Box>

                      {/* Section */}
                      <Box textAlign="center">
                        <Typography
                          sx={{ bgcolor: "#DFD5FF", px: 1.2, py: 0.3, borderRadius: "6px", fontSize: "0.7rem", fontWeight: 500, color: boyColor, mb: 0.3 }}
                        >
                          Section
                        </Typography>
                        <Typography fontWeight={600} fontSize="0.9rem">{item.section || "-"}</Typography>

                        <PieChart width={70} height={70}>
                          <Pie
                            data={[{ value: girlsPercent }, { value: 100 - girlsPercent }]}
                            innerRadius={23} outerRadius={30} dataKey="value" startAngle={90} endAngle={-270}
                          >
                            <Cell fill={girlColor} />
                            <Cell fill={trackColor} />
                          </Pie>
                          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="bold" fill={girlColor}>
                            {girlsPercent}%
                          </text>
                        </PieChart>
                      </Box>

                      {/* Total */}
                      <Box flex={1} textAlign="center">
                        <Typography fontSize="0.85rem" fontWeight={600} color={boyColor}>
                          No. of Students
                        </Typography>
                        <Typography fontSize="1.8rem" fontWeight={700} color={boyColor}>
                          {total}
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Legend */}
                    <Box display="flex" gap={3} mt={1} mb={1}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 14, height: 14, bgcolor: boyColor, borderRadius: "50%" }} />
                        <Typography fontSize="0.8rem" fontWeight="600">{boys} (Boys)</Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 14, height: 14, bgcolor: girlColor, borderRadius: "50%" }} />
                        <Typography fontSize="0.8rem" fontWeight="600">{girls} (Girls)</Typography>
                      </Box>
                    </Box>

                    <Box sx={{ borderTop: theme.palette.mode === "dark" ? "1px solid rgba(255,255,255,0.1)" : "1px solid #f0f0f0", my: 1 }} />

                    {/* Actions */}
                    <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" mt={1}>
                      <Stack direction="row" spacing={1}>
                         {userRole !== 2 && (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => navigate("/EditClassForm", { state: { item } })}
                        >
                          Edit
                        </Button>
                         )}
                          {userRole !== 2 && (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleOpenConfirm(index)}
                          sx={{
                            bgcolor: "#F44336",
                            textTransform: "none",
                            fontSize: "0.75rem",
                            "&:hover": { bgcolor: "#D32F2F" }
                          }}
                        >
                          Delete
                        </Button>
                          )}
                      </Stack>
                      <Typography fontWeight={600} color={boyColor}>{item.teacher || "-"}</Typography>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* Confirmation Dialog */}
      <Dialog open={openConfirm} onClose={handleCancelDelete} maxWidth="xs" fullWidth>
        <DialogTitle
          sx={{ bgcolor: boyColor, color: "#fff", fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          Confirm Delete
          <IconButton aria-label="close" onClick={handleCancelDelete} sx={{ color: "#fff" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          Are you sure you want to delete this class section card? This action cannot be undone.
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCancelDelete} sx={{ textTransform: "none", bgcolor: "#9e9e9e", color: "#fff", "&:hover": { bgcolor: "#757575" } }}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} sx={{ textTransform: "none", bgcolor: "#F44336", color: "#fff", "&:hover": { bgcolor: "#d32f2f" } }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
