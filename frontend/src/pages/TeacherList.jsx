import React, { useEffect, useState, useMemo } from "react";
import API from "../api";
import { Snackbar, Alert } from "@mui/material";
import {
  Box,
  Button,
  Typography,
  TextField,
  InputLabel,
  CssBaseline,
  IconButton,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import "@fontsource/poppins";
import AddIcon from "@mui/icons-material/Add";
import { CodeOutlined, HorizontalRule, HorizontalRuleOutlined } from "@mui/icons-material";
import { color } from "framer-motion";

function TeacherList({ darkMode }) {
  const commonInputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 3,
      backgroundColor: darkMode ? "#1e1e1e" : "#fff",

      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#8b68c7ff", // Default border color

      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3", // On hover
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: "#6a3fb3", // On focus
        borderWidth: 2,
      },
    },
    "& .MuiInputBase-input": {
      fontSize: "0.9rem",
      fontFamily: "Poppins, sans-serif",
      height: "100%",
      boxSizing: "border-box",
      padding: "10px",

    },
    "& .MuiInputLabel-root": {
      color: "#6a3fb3",
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#6a3fb3",
    },


  };

  const sectionStyle = {
    mb: 4,
    borderRadius: 4,
    p: { xs: 2, sm: 3 },
    backgroundColor: darkMode ? "#1e1e1e" : "#fdfdfd",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
  };
  const fieldWrapperStyle = {
    width: {
      xs: "100%",
      sm: "100%",
      md: "30%",
      lg: "30%",
    },
    mx: 1,
    mb: 2,
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light",
          primary: { main: "#6a3fb3" },
          secondary: { main: "#bca7f3" },
        },
        typography: { fontFamily: '"Poppins", sans-serif', fontSize: 13 },
      }),
    [darkMode]
  );

  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewData, setViewData] = useState(null);
  const [editData, setEditData] = useState(null); // For editing
  const navigate = useNavigate();
  const [deleteEmployeeId, setDeleteEmployeeId] = useState(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  // useEffect(() => {
  //   const stored = JSON.parse(localStorage.getItem("employees")) || [];
  //   setEmployees(stored);
  // }, []);



  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await  API.get("/teachers-list");
      console.log("API Response:", res.data);

      const rawEmployees = Array.isArray(res.data) ? res.data : res.data.Employee || [];
      const mappedEmployees = rawEmployees.map(emp => ({
        id: emp.id,
        employeeId: emp.employee_id,
        name: emp.name,
        role: emp.role_name,
        email: emp.email,
        contact: emp.contact,
        gender: emp.gender,
        nationality: emp.nationality,
        qualification: emp.qualification,
        dob: emp.DOB,
        DOJ: emp.DOJ,
        experience: emp.experience,
        address: emp.address,
        salary: emp.salary ,
        fatherName: emp.guardian_name,
        bloodGroup: emp.Blood_group,
        roleId:emp.employee_role,
        picture:emp.profile,
        documents:emp.documents,
      }));

      setEmployees(mappedEmployees);
    } catch (error) {
      console.error("Error fetching employees:", error);
      setEmployees([]);
    }
  };



  const handleDelete = (id) => {
    setDeleteEmployeeId(id);
    setConfirmDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await  API.delete(`/EmployeeDelete/${deleteEmployeeId}`);
      showSuccessMessage("Teacher deleted successfully!");
      fetchEmployees();
    } catch (err) {
      console.error(err);
      alert("Failed to delete Teacher.");
    } finally {
      setConfirmDialogOpen(false);
    }
  };


  const showSuccessMessage = (message) => {
    setSuccessMessage(message);
    setOpenSnackbar(true);
  };



  const handleView = (emp) => {
    setViewData(emp);
  };


  // console.log("view data" ,viewData);


  const handleCloseView = () => setViewData(null);
  const handleCloseEdit = () => setEditData(null);

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log(filteredEmployees);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* <Box sx={{ p: 2, bgcolor: "#f5f5f5", minHeight: "100vh" }}> */}
      <Paper
        sx={{
          p: 2,
          borderRadius: 4,
          backgroundColor: darkMode ? "#121212" : "##f5f5f5",
          minHeight: "100vh",
        }}
      >


        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              bgcolor: "#fff",
              p: 1,
              borderRadius: 2,
              boxShadow: 1,


              mb: 3,
            }}
          >
            <TextField
              placeholder="Search Employee"
              variant="standard"
              fullWidth
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ disableUnderline: true }}
            />
            <IconButton>
              <SearchIcon />
            </IconButton>
          </Box>

          <Box display="flex" justifyContent="flex-end" mb={5}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
             sx={{
                bgcolor: "#1a3cc1",
                "&:hover": { bgcolor: "#162c99" },
                textTransform: "none",
                fontWeight: 600,
              }}
              onClick={() => navigate("/AddEmployee")}
            >
              Add New
            </Button>

          </Box>
        </Box>

        {/* Employee Cards */}
        <Grid
          container
          spacing={3}
          bgcolor="#ffffffff"
          display={"flex"}
          justifyContent={"center"}
        >
          {filteredEmployees.length > 0 ? (
            filteredEmployees.map((emp) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={emp.id}>
                <Card
                  sx={{
                    borderRadius: 2,
                    boxShadow: 2,
                    width: { xs: 230, md: 250 },
                    px: 4,
                  }}
                >
                  <CardContent sx={{ textAlign: "center" }}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: "#1976d2",
                        mx: "auto",
                      }}
                    >
                      {emp.profile ? (
                       <img src={`${emp.profile}`} alt="Employee" />


                      ) : (
                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-400 text-white text-xl font-bold">
                          {emp.name?.charAt(0).toUpperCase()}
                        </div>
                      )}

                    </Avatar>
                  <Chip
                      label={emp.role}
                      size="small"
                      sx={{
                        mt: 1,
                        bgcolor: "#d8c9ff",
                        color: "#5a35b1",
                        fontWeight: "bold",
                      }}
                    />
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: "bold", mt: 1 }}
                    >
                      {emp.employeeId}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                      {emp.name}
                    </Typography>

                    <Box
                      display={"flex"}
                      spacing={2}
                      justifyContent="center"
                      sx={{ mt: 1, }}
                    >
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => handleView(emp)}
                        sx={{ m: 0.5 }}
                      >
                        View
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="warning"
                        onClick={() => navigate("/EditEmployee", { state: emp })}
                        // onClick={() => handleEdit(emp)}
                        sx={{ m: 0.5 }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="error"

                        onClick={() => handleDelete(emp.id)}
                        sx={{ m: 0.5 }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))
          ) : (
            <Typography variant="body1" sx={{ mt: 2, mx: "auto" }}>
              No employees found.
            </Typography>
          )}
        </Grid>

        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle sx={{
            background: "linear-gradient(to right, #6a3fb3, #bca7f3)",
            color: "#fff", fontWeight: "bold", textAlign: "center",
          }}>
            Confirm Delete
          </DialogTitle>
          <DialogContent dividers>
            <Typography>Are you sure you want to delete this Employee?</Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button variant="outlined" onClick={() => setConfirmDialogOpen(false)} sx={{ borderRadius: 2, px: 3 }}>
              Cancel
            </Button>
            <Button variant="contained" onClick={confirmDelete}
              sx={{
                background: "linear-gradient(to right, #d32f2f, #b71c1c)", color: "#fff", fontWeight: "bold", borderRadius: 2, px: 3,
                "&:hover": { background: "linear-gradient(to right, #c62828, #9f1a1a)" }
              }}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>


        <Dialog
          open={!!viewData}
          onClose={handleCloseView}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
              overflow: "hidden",
            },
          }}
        >
          {viewData && (
            <Box
              sx={{ display: "flex", flexDirection: "column", height: "80vh" }}
            >
              <Box
                sx={{
                  bgcolor: "#a78bfa",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 2.5,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Avatar
                    src={
                      viewData.picture instanceof File
                        ? URL.createObjectURL(viewData.picture)
                        : viewData.picture || ""
                    }
                    
                    alt={viewData.role}
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: "#fff",
                      border: "3px solid #fff",
                      boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
                    }}
                  />
                 
                  <Box>
                 
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, color: "#fff", fontFamily: "Poppins, sans-serif", fontSize: 25 }}
                    >
                      {viewData.name}
                    </Typography>
                     <Chip
                      label={viewData.role}
                      size="small"
                      sx={{
                        mt: 1,
                        bgcolor: "#d8c9ff",
                        color: "#5a35b1",
                        fontWeight: "bold",
                      }}
                    />
                  </Box>
                </Box>

              </Box>

              <DialogContent
                dividers
                sx={{
                  flex: 1,
                  bgcolor: "#fff",
                  p: 3,
                  overflowY: "auto",
                }}
              >
                <Grid
                  container
                  spacing={2}
                  alignItems={"center"}
                  justifyContent={"center"}
                >
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    sx={{
                      bgcolor: "rgba(242, 246, 255, 0.53)",
                      boxShadow: "0px 0px 4px 0px rgba(223, 197, 255, 1)",
                      borderRadius: 3,
                      p: 2,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      width: 400,
                    }}
                  >
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Employee  Id :</strong>{viewData.employeeId}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Employee Role :</strong> {viewData.role}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Monthly Salary :</strong> {viewData.salary}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Username :</strong> {viewData.name}
                    </Typography>
                    <Typography>
                      <strong>Password :</strong> {viewData.password}
                    </Typography>
                  </Grid>
                

                  <Grid
                    item
                    xs={12}
                    sm={4}
                    sx={{
                      bgcolor: "rgba(242, 246, 255, 0.53)",
                      boxShadow: "0px 0px 4px 0px rgba(223, 197, 255, 1)",
                      borderRadius: 3,
                      p: 2,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      width: 400,
                    }}
                  >
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Contact :</strong> {viewData.contact}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Gender :</strong> {viewData.gender}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Joining Date :</strong> {viewData.DOJ}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Email :</strong> {viewData.email}
                    </Typography>
                    <Typography>
                      <strong>DOB :</strong> {viewData.dob}
                    </Typography>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    sm={4}
                    sx={{
                      bgcolor: "rgba(242, 246, 255, 0.53)",
                      boxShadow: "0px 0px 4px 0px rgba(223, 197, 255, 1)",
                      borderRadius: 3,
                      p: 2,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      width: 400,
                    }}
                  >
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>National ID :</strong> {viewData.nationality}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Father/Husband Name :</strong>{" "}
                      {viewData.fatherName}
                    </Typography>
                    <Typography
                      sx={{
                        pb: 0.5,
                        borderBottom: "1px solid  rgba(223, 197, 255, 1)",
                      }}
                    >
                      <strong>Address :</strong> {viewData.address}
                    </Typography>
                    <Typography>
                      <strong>Highest Qualification :</strong>{" "}
                      {viewData.qualification}
                    </Typography>

                    <Typography>
                      <strong>blood Group :</strong>{" "}
                      {viewData.bloodGroup}
                    </Typography>
                  </Grid>

                    <Grid
                    item
                    xs={12}
                    sm={4}
                    sx={{
                      minHeight: 200, // 👈 sets default height (adjust as needed)
                      maxHeight: 200,
                      bgcolor: "rgba(242, 246, 255, 0.53)",
                      boxShadow: "0px 0px 4px 0px rgba(223, 197, 255, 1)",
                      borderRadius: 3,
                      p: 2,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      width: 400,
                    }}
                  >
                    {viewData.documents && viewData.documents.length > 0 ? (
                      <Box sx={{ mt: 2 }}>
                        <Typography sx={{ fontWeight: "bold", mb: 1 }}>Documents:</Typography>
                        {viewData.documents.map((doc, index) => (
                          <Box key={index} sx={{ ml: 2, mb: 1 }}>
                            <Typography component="span">{doc.name} : </Typography>
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#673ab7", textDecoration: "underline" }}
                            >
                              View / Download
                            </a>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Box sx={{ mt: 2 }}>
                        <Typography sx={{ color: "grey" }}>
                          No documents uploaded
                        </Typography>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </DialogContent>

              {/* Fixed Footer */}
              <DialogActions sx={{ bgcolor: "#f9fafb", p: 2 }}>
                <Button
                  onClick={handleCloseView}
                  variant="contained"
                  sx={{
                    bgcolor: "#a78bfa",
                    "&:hover": { bgcolor: "#8b5cf6" },
                    borderRadius: 2,
                    px: 3,
                  }}
                >
                  Close
                </Button>
              </DialogActions>

              {/* Snackbar */}
              <Snackbar open={openSnackbar} autoHideDuration={3000} onClose={() => setOpenSnackbar(false)}
                TransitionComponent={(props) => <Slide {...props} direction="up" />}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert severity="success" variant="filled" sx={{ width: "100%" }} onClose={() => setOpenSnackbar(false)}>
                  {successMessage}
                </Alert>
              </Snackbar>

            </Box>
          )}
        </Dialog>


      </Paper>
    </ThemeProvider>
  );
}

export default TeacherList;
