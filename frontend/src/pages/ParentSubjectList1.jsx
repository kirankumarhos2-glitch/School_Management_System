import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  CircularProgress,
  Alert,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// Icons
import CalculateIcon from "@mui/icons-material/Calculate";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ScienceIcon from "@mui/icons-material/Science";
import PublicIcon from "@mui/icons-material/Public";
import CodeIcon from "@mui/icons-material/Code";

// --- HELPER FUNCTION ---
const getIconForSubject = (subjectName) => {
  const name = subjectName?.toLowerCase() || "";
  if (name.includes("math")) return <CalculateIcon />;
  if (name.includes("english") || name.includes("eng")) return <MenuBookIcon />;
  if (name.includes("science")) return <ScienceIcon />;
  if (name.includes("social")) return <PublicIcon />;
  if (name.includes("computer") || name.includes("php")) return <CodeIcon />;
  return <MenuBookIcon />;
};

const VisualGridDesign = ({ darkMode }) => {
  // --- STATE ---
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [error, setError] = useState(null);

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#6a3fb3" },
        },
        typography: { fontFamily: '"Poppins", sans-serif' },
      }),
    [darkMode]
  );

  // --- FETCH SUBJECTS ---
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setLoadingSubjects(false);
      return;
    }

    const parentId = JSON.parse(storedUser)?.id;

    axios
      .post("http://localhost:8000/api/student-subjects", {
        parent_id: parentId,
      })
      .then((res) => {
        const formattedData = res.data.map((item) => ({
          name: item.name,
          teacher: item.teacher || "Not Assigned",
          color: item.color,
          iconColor: item.iconColor,
        }));
        setSubjects(formattedData);
      })
      .catch(() => setError("Unable to fetch subjects"))
      .finally(() => setLoadingSubjects(false));
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ p: 4, minHeight: "100vh", bgcolor: darkMode ? "#121212" : "#f9f9f9" }}>
        
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loadingSubjects ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={6} justifyContent="center">
            {subjects.map((sub, index) => (
              <Grid 
                item 
                xs={12} 
                sm={6} 
                md={4} // 3 cards per row
                key={index}
                display="flex" 
                justifyContent="center"
              >
                <Card
                  sx={{
                    width: "250px",   
                    height: "260px",    
                    borderRadius: "16px",
                    boxShadow:
                      selectedSubject?.name === sub.name
                        ? "0 0 0 2px #6a3fb3"
                        : "0 4px 20px rgba(0,0,0,0.05)",
                    transition: "all 0.3s",
                    cursor: "pointer",
                    position: "relative",
                    overflow: "hidden",
                    bgcolor: darkMode ? "#1e1e1e" : "#fff",
                  }}
                >
                  {/* Decorative Circle */}
                  <Box
                    sx={{
                      position: "absolute",
                      top: -20,
                      right: -20,
                      width: 100,
                      height: 100,
                      borderRadius: "50%",
                      backgroundColor: sub.color,
                      opacity: 1, // Lowered opacity so it doesn't distract from content
                      zIndex: 0,
                    }}
                  />

                  
                  
                  <CardContent 
                    sx={{ 
                      p: 3, 
                      height: "100%", 
                      display: "flex", 
                      flexDirection: "column", 
                      alignItems: "center", 
                      justifyContent: "space-between", 
                      position: "relative",
                      zIndex: 1,
                      textAlign: "center"
                    }}
                  >
                    
                    {/* Top: Icon */}
                    <Box
                      sx={{
                        width: 50,
                        height: 50,
                        borderRadius: "12px",
                        backgroundColor: sub.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: sub.iconColor,
                        mt: 1, // small margin top
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                      }}
                    >
                      {getIconForSubject(sub.name)}
                    </Box>

                    {/* Middle: Subject Name */}
                    <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                      {sub.name}
                    </Typography>

                    {/* Bottom: Teacher Info */}
                    <Box 
                        sx={{ 
                            display: "flex", 
                            alignItems: "center", 
                            justifyContent: "center",
                            gap: 1.5, 
                            bgcolor: darkMode ? "#2c2c2c" : "#f4f6f8",
                            px: 2,
                            py: 1,
                            borderRadius: "20px",
                            width: "100%"
                        }}
                    >
                      <Avatar
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "12px",
                          bgcolor: sub.iconColor,
                        }}
                      >
                        {sub.teacher?.[0] || "T"}
                      </Avatar>
                      <Box sx={{ textAlign: "left" }}>
                        <Typography variant="caption" display="block" color="text.secondary" sx={{ lineHeight: 1 }}>
                          Teacher
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem" }}>
                          {sub.teacher}
                        </Typography>
                      </Box>
                    </Box>

                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </ThemeProvider>
  );
};

export default VisualGridDesign;