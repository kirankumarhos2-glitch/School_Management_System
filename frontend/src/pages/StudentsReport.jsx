import React, { useState } from "react";
import {
    Box,
    Grid,
    Paper,
    Typography,
    Button,
    TextField,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import { useTheme } from "@mui/material/styles"; 
import StudentReport from "./StudentReport";
import  ClassSectionReport from './ClassSectionReport';
import GuardianReport from './GuardianReport';
const StudentsReport = () => {
    const theme = useTheme(); // ✅ access Material UI theme
    const isDark = theme.palette.mode === "dark"; // ✅ detect dark mode
    const [selectedReport, setSelectedReport] = useState("Student Report");

    // ✅ Input styling (fixed)
    const inputStyle = {
        mb: 2,
        "& .MuiOutlinedInput-root": {
            borderRadius: "30px",
            backgroundColor: isDark ? theme.palette.background.paper : "#ffffff",
            "& fieldset": { borderColor: isDark ? "#ffffff" : "#7b1fa2" },
            "&:hover fieldset": { borderColor: "#7b1fa2" },
            "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
            minHeight: "40px",
            height: "40px",
        },
        "& .MuiInputBase-input": {
            fontFamily: "Poppins, sans-serif",
            padding: "8px 12px",
        },
        "& .MuiSelect-select": {
            fontFamily: "Poppins, sans-serif",
            padding: "8px 12px",
            width: "100%",
            display: "flex",
            alignItems: "center",
        },
        "& .MuiInputLabel-root": {
            fontFamily: "Poppins, sans-serif",
            "&.Mui-focused": { color: "#7b1fa2" },
        },
        "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
        "& .MuiSelect-outlined": { borderRadius: "30px" },
    };

    const reports = [
        "Student Report",
        "Class & Section Report",
        "Guardian Report",
        "Student History",
        "Student Login Credential",
        "Parent Login Credential",
        // "Class Subject Report",
        // "Admission Report",
        // "Sibling Report",
        // "Student Profile",
        // "Student Gender Ratio Report",
        // "Student Teacher Ratio Report",
        // "Online Admission Report",
    ];

    const renderContent = () => {
        switch (selectedReport) {
            case "Student Report":

            
                return (
                    <Box>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Select Criteria
                        </Typography>
                           <StudentReport/>
                    </Box>
                );

            case "Class & Section Report":
                return (
                    <Box>
                        <ClassSectionReport/>
                    </Box>
                );

            case "Guardian Report":
                return (
                    <Box>
                        <GuardianReport/>
                    </Box>
                );

            case "Student History":
                return (
                    <Box>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Select Criteria
                        </Typography>
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            {["Class", "Admission Year"].map(
                                (label, i) => (
                                    <Grid item xs={12} sm={2.4} key={i}>
                                        <TextField
                                            select
                                            label={label}
                                            fullWidth
                                            size="small"
                                            sx={{ ...inputStyle, minWidth: 180 }}
                                        >
                                            <MenuItem value="">Select</MenuItem>
                                        </TextField>
                                    </Grid>
                                )
                            )}
                            <Grid item xs={12} sm={1.5}>
                                <Button
                                    variant="contained"
                                    sx={{
                                        mt: { xs: 1, sm: 0 },
                                        bgcolor: "#0c2149",
                                        "&:hover": { bgcolor: "#132e66" },
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        px: 3,
                                    }}
                                >
                                    Search
                                </Button>
                            </Grid>
                        </Grid>
                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                            Student History Report
                        </Typography>

                        <TableContainer
                            component={Paper}
                            sx={{ borderRadius: "10px", overflow: "hidden" }}
                        >
                            <Table>
                                <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
                                    <TableRow>
                                        {[
                                            "Admission No",
                                            "Student Name",
                                            "Admission Date",
                                            "Class (Start-End)",
                                            "Session (Start-End)",
                                            "Years",
                                            "Mobile Number",
                                            "Guardian Name",
                                            "Guardian Phone",
                                        ].map((head, i) => (
                                            <TableCell
                                                key={i}
                                                sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                                            >
                                                {head}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
                                            >
                                                No data available in table
                                            </Typography>
                                            <img
                                                src="/no-data.svg"
                                                alt="no data"
                                                width="60"
                                                height="60"
                                                style={{ opacity: 0.7 }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                );

            case "Student Login Credential":
                return (
                    <Box>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Select Criteria
                        </Typography>
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            {["Class *", "Section *"].map(
                                (label, i) => (
                                    <Grid item xs={12} sm={2.4} key={i}>
                                        <TextField
                                            select
                                            label={label}
                                            fullWidth
                                            size="small"
                                            sx={{ ...inputStyle, minWidth: 180 }}
                                        >
                                            <MenuItem value="">Select</MenuItem>
                                        </TextField>
                                    </Grid>
                                )
                            )}
                            <Grid item xs={12} sm={1.5}>
                                <Button
                                    variant="contained"
                                    sx={{
                                        mt: { xs: 1, sm: 0 },
                                        bgcolor: "#0c2149",
                                        "&:hover": { bgcolor: "#132e66" },
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        px: 3,
                                    }}
                                >
                                    Search
                                </Button>
                            </Grid>
                        </Grid>
                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                            Student Credential Report
                        </Typography>

                        <TableContainer
                            component={Paper}
                            sx={{ borderRadius: "10px", overflow: "hidden" }}
                        >
                            <Table>
                                <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
                                    <TableRow>
                                        {[
                                            "Admission No",
                                            "Student Name",
                                            "Username",
                                            "Password"
                                        ].map((head, i) => (
                                            <TableCell
                                                key={i}
                                                sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                                            >
                                                {head}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
                                            >
                                                No data available in table
                                            </Typography>
                                            <img
                                                src="/no-data.svg"
                                                alt="no data"
                                                width="60"
                                                height="60"
                                                style={{ opacity: 0.7 }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                );

            case "Parent Login Credential":
                return (
                    <Box>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Select Criteria
                        </Typography>
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            {["Class *", "Section *"].map(
                                (label, i) => (
                                    <Grid item xs={12} sm={2.4} key={i}>
                                        <TextField
                                            select
                                            label={label}
                                            fullWidth
                                            size="small"
                                            sx={{ ...inputStyle, minWidth: 180 }}
                                        >
                                            <MenuItem value="">Select</MenuItem>
                                        </TextField>
                                    </Grid>
                                )
                            )}
                            <Grid item xs={12} sm={1.5}>
                                <Button
                                    variant="contained"
                                    sx={{
                                        mt: { xs: 1, sm: 0 },
                                        bgcolor: "#0c2149",
                                        "&:hover": { bgcolor: "#132e66" },
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        px: 3,
                                    }}
                                >
                                    Search
                                </Button>
                            </Grid>
                        </Grid>
                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                            Parent Credential Report
                        </Typography>

                        <TableContainer
                            component={Paper}
                            sx={{ borderRadius: "10px", overflow: "hidden" }}
                        >
                            <Table>
                                <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
                                    <TableRow>
                                        {[
                                            "Admission No",
                                            "Student Name",
                                            "Parent Username",
                                            "Parent Password"
                                        ].map((head, i) => (
                                            <TableCell
                                                key={i}
                                                sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                                            >
                                                {head}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
                                            >
                                                No data available in table
                                            </Typography>
                                            <img
                                                src="/no-data.svg"
                                                alt="no data"
                                                width="60"
                                                height="60"
                                                style={{ opacity: 0.7 }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                );

            case "Class Subject Report":
                return (
                    <Box>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Select Criteria
                        </Typography>
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            {["Class *", "Section *"].map(
                                (label, i) => (
                                    <Grid item xs={12} sm={2.4} key={i}>
                                        <TextField
                                            select
                                            label={label}
                                            fullWidth
                                            size="small"
                                            sx={{ ...inputStyle, minWidth: 180 }}
                                        >
                                            <MenuItem value="">Select</MenuItem>
                                        </TextField>
                                    </Grid>
                                )
                            )}
                            <Grid item xs={12} sm={1.5}>
                                <Button
                                    variant="contained"
                                    sx={{
                                        mt: { xs: 1, sm: 0 },
                                        bgcolor: "#0c2149",
                                        "&:hover": { bgcolor: "#132e66" },
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        px: 3,
                                    }}
                                >
                                    Search
                                </Button>
                            </Grid>
                        </Grid>
                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                            Class Subject Report
                        </Typography>

                        <TableContainer
                            component={Paper}
                            sx={{ borderRadius: "10px", overflow: "hidden" }}
                        >
                            <Table>
                                <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
                                    <TableRow>
                                        {[
                                            "Class",
                                            "Section",
                                            "Subject",
                                            "Teacher",
                                            "Time",
                                            "Room no"
                                        ].map((head, i) => (
                                            <TableCell
                                                key={i}
                                                sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                                            >
                                                {head}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
                                            >
                                                No data available in table
                                            </Typography>
                                            <img
                                                src="/no-data.svg"
                                                alt="no data"
                                                width="60"
                                                height="60"
                                                style={{ opacity: 0.7 }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                );

            case "Admission Report":
                return (
                    <Box>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                            Select Criteria
                        </Typography>
                        <Grid container spacing={2} sx={{ mb: 3 }}>
                            {["Search Type *"].map(
                                (label, i) => (
                                    <Grid item xs={12} sm={2.4} key={i}>
                                        <TextField
                                            select
                                            label={label}
                                            fullWidth
                                            size="small"
                                            sx={{ ...inputStyle, minWidth: 180 }}
                                        >
                                            <MenuItem value="">Select</MenuItem>
                                        </TextField>
                                    </Grid>
                                )
                            )}
                            <Grid item xs={12} sm={1.5}>
                                <Button
                                    variant="contained"
                                    sx={{
                                        mt: { xs: 1, sm: 0 },
                                        bgcolor: "#0c2149",
                                        "&:hover": { bgcolor: "#132e66" },
                                        borderRadius: "8px",
                                        textTransform: "none",
                                        px: 3,
                                    }}
                                >
                                    Search
                                </Button>
                            </Grid>
                        </Grid>
                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                            Admission Report
                        </Typography>

                        <TableContainer
                            component={Paper}
                            sx={{ borderRadius: "10px", overflow: "hidden" }}
                        >
                            <Table>
                                <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
                                    <TableRow>
                                        {[
                                            "Admission No",
                                            "Student Name",
                                            "Class",
                                            "Father Name",
                                            "Date of Birth",
                                            "Admission Date",
                                            "Gender",
                                            "Category",
                                            "Mobile Number"
                                        ].map((head, i) => (
                                            <TableCell
                                                key={i}
                                                sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                                            >
                                                {head}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <TableRow>
                                        <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
                                            >
                                                No data available in table
                                            </Typography>
                                            <img
                                                src="/no-data.svg"
                                                alt="no data"
                                                width="60"
                                                height="60"
                                                style={{ opacity: 0.7 }}
                                            />
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                );

            // case "Sibling Report":
            //     return (
            //         <Box>
            //             <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            //                 Select Criteria
            //             </Typography>
            //             <Grid container spacing={2} sx={{ mb: 3 }}>
            //                 {["Class *", "Section *"].map(
            //                     (label, i) => (
            //                         <Grid item xs={12} sm={2.4} key={i}>
            //                             <TextField
            //                                 select
            //                                 label={label}
            //                                 fullWidth
            //                                 size="small"
            //                                 sx={{ ...inputStyle, minWidth: 180 }}
            //                             >
            //                                 <MenuItem value="">Select</MenuItem>
            //                             </TextField>
            //                         </Grid>
            //                     )
            //                 )}
            //                 <Grid item xs={12} sm={1.5}>
            //                     <Button
            //                         variant="contained"
            //                         sx={{
            //                             mt: { xs: 1, sm: 0 },
            //                             bgcolor: "#0c2149",
            //                             "&:hover": { bgcolor: "#132e66" },
            //                             borderRadius: "8px",
            //                             textTransform: "none",
            //                             px: 3,
            //                         }}
            //                     >
            //                         Search
            //                     </Button>
            //                 </Grid>
            //             </Grid>
            //             <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            //                 Sibling Report
            //             </Typography>

            //             <TableContainer
            //                 component={Paper}
            //                 sx={{ borderRadius: "10px", overflow: "hidden" }}
            //             >
            //                 <Table>
            //                     <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
            //                         <TableRow>
            //                             {[
            //                                 "Father Name",
            //                                 "Mother Name",
            //                                 "Guardian Name",
            //                                 "Guardian Phone",
            //                                 "Student Name(Sibling)",
            //                                 "Class",
            //                                 "Admission Date",
            //                                 "Gender"
            //                             ].map((head, i) => (
            //                                 <TableCell
            //                                     key={i}
            //                                     sx={{ fontWeight: 600, fontSize: "0.9rem" }}
            //                                 >
            //                                     {head}
            //                                 </TableCell>
            //                             ))}
            //                         </TableRow>
            //                     </TableHead>
            //                     <TableBody>
            //                         <TableRow>
            //                             <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
            //                                 <Typography
            //                                     variant="body2"
            //                                     sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
            //                                 >
            //                                     No data available in table
            //                                 </Typography>
            //                                 <img
            //                                     src="/no-data.svg"
            //                                     alt="no data"
            //                                     width="60"
            //                                     height="60"
            //                                     style={{ opacity: 0.7 }}
            //                                 />
            //                             </TableCell>
            //                         </TableRow>
            //                     </TableBody>
            //                 </Table>
            //             </TableContainer>
            //         </Box>
            //     );

            // case "Student Profile":
            //     return (
            //         <Box>
            //             <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            //                 Select Criteria
            //             </Typography>
            //             <Grid container spacing={2} sx={{ mb: 3 }}>
            //                 {["Search By Admission Date", "Class *", "Section *"].map(
            //                     (label, i) => (
            //                         <Grid item xs={12} sm={2.4} key={i}>
            //                             <TextField
            //                                 select
            //                                 label={label}
            //                                 fullWidth
            //                                 size="small"
            //                                 sx={{ ...inputStyle, minWidth: 260 }}
            //                             >
            //                                 <MenuItem value="">Select</MenuItem>
            //                             </TextField>
            //                         </Grid>
            //                     )
            //                 )}
            //                 <Grid item xs={12} sm={1.5}>
            //                     <Button
            //                         variant="contained"
            //                         sx={{
            //                             mt: { xs: 1, sm: 0 },
            //                             bgcolor: "#0c2149",
            //                             "&:hover": { bgcolor: "#132e66" },
            //                             borderRadius: "8px",
            //                             textTransform: "none",
            //                             px: 3,
            //                         }}
            //                     >
            //                         Search
            //                     </Button>
            //                 </Grid>
            //             </Grid>
            //             <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            //                 Student Credential Report
            //             </Typography>

            //             <TableContainer
            //                 component={Paper}
            //                 sx={{ borderRadius: "10px", minWidth: "1200px" }}
            //             >
            //                 <Table>
            //                     <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
            //                         <TableRow>
            //                             {[
            //                                 "Admission No",
            //                                 "Roll No",
            //                                 "Class",
            //                                 "Section",
            //                                 "First Name",
            //                                 "Last Name",
            //                                 "Gender",
            //                                 "Date of Birth",
            //                                 "Category",
            //                                 "Religion",
            //                                 "Caste",
            //                                 "Mobile Number",
            //                                 "Email", "Admission Date", "Blood Group", "House", "Height", "Weight", "Measurement Date", "Fees Discunt", "Father Name",
            //                                 "Father Number", "Father Occupation", "Mother name", "Mother Phone", "Mother Occupation",
            //                                 "If Guardian is", "Guardian Relation", "Guardian name", "Guardian occupation", "Guardian phone", "Guardian Email", "Guradian Address",
            //                                 "Current Address", "Permanent Address", "Route list", "Hostel Details",
            //                                 "Room No", "Bank Account No", "Bank Name", "IFSC code", "National Identification No", "Local Identification No",
            //                                 "RTE", "Previous School Details", "Note"
            //                             ].map((head, i) => (
            //                                 <TableCell
            //                                     key={i}
            //                                     sx={{ fontWeight: 600, fontSize: "0.9rem" }}
            //                                 >
            //                                     {head}
            //                                 </TableCell>
            //                             ))}
            //                         </TableRow>
            //                     </TableHead>
            //                     <TableBody>
            //                         <TableRow>
            //                             <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
            //                                 <Typography
            //                                     variant="body2"
            //                                     sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
            //                                 >
            //                                     No data available in table
            //                                 </Typography>
            //                                 <img
            //                                     src="/no-data.svg"
            //                                     alt="no data"
            //                                     width="60"
            //                                     height="60"
            //                                     style={{ opacity: 0.7 }}
            //                                 />
            //                             </TableCell>
            //                         </TableRow>
            //                     </TableBody>
            //                 </Table>
            //             </TableContainer>
            //         </Box>
            //     );

            // case "Student Gender Ratio Report":
            //     return (
            //         <Box>
            //             <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            //                 Student Gender Ratio Report
            //             </Typography>
            //             {/* Search Bar */}
            //             <Grid container spacing={2} sx={{ mb: 3 }}>
            //                 <Grid item xs={12} sm={3}>
            //                     <TextField
            //                         placeholder="Search..."
            //                         size="small"
            //                         fullWidth
            //                         sx={inputStyle}
            //                         InputProps={{
            //                             startAdornment: (
            //                                 <InputAdornment position="start">
            //                                     <i className="fas fa-search" style={{ color: "#888" }}></i>
            //                                 </InputAdornment>
            //                             ),
            //                         }}
            //                     />
            //                 </Grid>
            //                 <Grid item xs={12} sm={2}>
            //                     <Button
            //                         variant="contained"
            //                         sx={{
            //                             mt: { xs: 1, sm: 0 },
            //                             bgcolor: "#0c2149",
            //                             "&:hover": { bgcolor: "#132e66" },
            //                             borderRadius: "8px",
            //                             textTransform: "none",
            //                             px: 3,
            //                         }}
            //                     >
            //                         Search
            //                     </Button>
            //                 </Grid>
            //             </Grid>
            //             <TableContainer component={Paper} sx={{ borderRadius: "10px", overflow: "hidden" }}>
            //                 <Table>
            //                     <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
            //                         <TableRow>
            //                             {[ "Class (section)", "Total boys", "Total girls","Total students","Boys-Girls Ratio"].map((head, i) => (
            //                                 <TableCell key={i} sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
            //                                     {head}
            //                                 </TableCell>
            //                             ))}
            //                         </TableRow>
            //                     </TableHead>
            //                     <TableBody>
            //                         {[1, 2, 3, 4].map((row, i) => (
            //                             <TableRow key={i}>
            //                                 <TableCell></TableCell>
            //                                 <TableCell></TableCell>
            //                                 <TableCell></TableCell>
            //                                 <TableCell></TableCell>
            //                             </TableRow>
            //                         ))}
            //                     </TableBody>
            //                 </Table>
            //             </TableContainer>
            //         </Box>
            //     );

            // case "Student Teacher Ratio Report":
            //     return (
            //         <Box>
            //             <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            //                 Student Teacher Ratio Report
            //             </Typography>
            //             {/* Search Bar */}
            //             <Grid container spacing={2} sx={{ mb: 3 }}>
            //                 <Grid item xs={12} sm={3}>
            //                     <TextField
            //                         placeholder="Search..."
            //                         size="small"
            //                         fullWidth
            //                         sx={inputStyle}
            //                         InputProps={{
            //                             startAdornment: (
            //                                 <InputAdornment position="start">
            //                                     <i className="fas fa-search" style={{ color: "#888" }}></i>
            //                                 </InputAdornment>
            //                             ),
            //                         }}
            //                     />
            //                 </Grid>
            //                 <Grid item xs={12} sm={2}>
            //                     <Button
            //                         variant="contained"
            //                         sx={{
            //                             mt: { xs: 1, sm: 0 },
            //                             bgcolor: "#0c2149",
            //                             "&:hover": { bgcolor: "#132e66" },
            //                             borderRadius: "8px",
            //                             textTransform: "none",
            //                             px: 3,
            //                         }}
            //                     >
            //                         Search
            //                     </Button>
            //                 </Grid>
            //             </Grid>
            //             <TableContainer component={Paper} sx={{ borderRadius: "10px", overflow: "hidden" }}>
            //                 <Table>
            //                     <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
            //                         <TableRow>
            //                             {["Class (section)", "Total Students", "Total Assigned teachers","Student-Teacher Ratio"].map((head, i) => (
            //                                 <TableCell key={i} sx={{ fontWeight: 600, fontSize: "0.9rem" }}>
            //                                     {head}
            //                                 </TableCell>
            //                             ))}
            //                         </TableRow>
            //                     </TableHead>
            //                     <TableBody>
            //                         {[1, 2, 3, 4].map((row, i) => (
            //                             <TableRow key={i}>
            //                                 <TableCell></TableCell>
            //                                 <TableCell></TableCell>
            //                                 <TableCell></TableCell>
            //                                 <TableCell></TableCell>
            //                             </TableRow>
            //                         ))}
            //                     </TableBody>
            //                 </Table>
            //             </TableContainer>
            //         </Box>
            //     );

            // case "Online Admission Report":
            //     return (
            //         <Box>
            //             <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            //                 Select Criteria
            //             </Typography>
            //             <Grid container spacing={2} sx={{ mb: 3 }}>
            //                 {["Class *", "Section *", "Status"].map(
            //                     (label, i) => (
            //                         <Grid item xs={12} sm={2.4} key={i}>
            //                             <TextField
            //                                 select
            //                                 label={label}
            //                                 fullWidth
            //                                 size="small"
            //                                 sx={{ ...inputStyle, minWidth: 180 }}
            //                             >
            //                                 <MenuItem value="">Select</MenuItem>
            //                             </TextField>
            //                         </Grid>
            //                     )
            //                 )}
            //                 <Grid item xs={12} sm={1.5}>
            //                     <Button
            //                         variant="contained"
            //                         sx={{
            //                             mt: { xs: 1, sm: 0 },
            //                             bgcolor: "#0c2149",
            //                             "&:hover": { bgcolor: "#132e66" },
            //                             borderRadius: "8px",
            //                             textTransform: "none",
            //                             px: 3,
            //                         }}
            //                     >
            //                         Search
            //                     </Button>
            //                 </Grid>
            //             </Grid>
            //             <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
            //                 Online Admission Report
            //             </Typography>

            //             <TableContainer
            //                 component={Paper}
            //                 sx={{ borderRadius: "10px", overflow: "hidden" }}
            //             >
            //                 <Table>
            //                     <TableHead sx={{ backgroundColor: "#f5f6fa" }}>
            //                         <TableRow>
            //                             {[
            //                                 "Refernce No",
            //                                 "Admission No",
            //                                 "Student Name",
            //                                 "Class",
            //                                 "Mobile Number",
            //                                 "Date of Birth",
            //                                 "Gender",
            //                                 "Form Status",
            //                                 "Payment Status",
            //                                 "Enrolled",
            //                                 "Amount"
            //                             ].map((head, i) => (
            //                                 <TableCell
            //                                     key={i}
            //                                     sx={{ fontWeight: 600, fontSize: "0.9rem" }}
            //                                 >
            //                                     {head}
            //                                 </TableCell>
            //                             ))}
            //                         </TableRow>
            //                     </TableHead>
            //                     <TableBody>
            //                         <TableRow>
            //                             <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
            //                                 <Typography
            //                                     variant="body2"
            //                                     sx={{ color: "#f66", mb: 1, fontWeight: 500 }}
            //                                 >
            //                                     No data available in table
            //                                 </Typography>
            //                                 <img
            //                                     src="/no-data.svg"
            //                                     alt="no data"
            //                                     width="60"
            //                                     height="60"
            //                                     style={{ opacity: 0.7 }}
            //                                 />
            //                             </TableCell>
            //                         </TableRow>
            //                     </TableBody>
            //                 </Table>
            //             </TableContainer>
            //         </Box>
            //     );

            default:
                return (
                    <Paper sx={{ p: 3, textAlign: "center", color: "#888" }}>
                        {selectedReport} content coming soon...
                    </Paper>
                );
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            {/* <Typography
                variant="h5"
                sx={{ mb: 3, fontWeight: 700, color: "#1a2faa" }}
            >
                Student Information Report
            </Typography> */}

            {/* Report Selection Panel */}
            <Paper
                sx={{
                    p: 2,
                    mb: 3,
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        md: "repeat(3, 1fr)",
                    },
                    gap: 2,
                }}
            >
                {reports.map((r) => (
                    <Button
                        key={r}
                        variant={selectedReport === r ? "contained" : "outlined"}
                        onClick={() => setSelectedReport(r)}
                        sx={{
                            justifyContent: "flex-start",
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: "8px",
                            bgcolor:
                                selectedReport === r ? "#0c2149" : "transparent",
                            color: selectedReport === r ? "#fff" : "#000",
                            "&:hover": {
                                bgcolor:
                                    selectedReport === r ? "#132e66" : "rgba(0,0,0,0.05)",
                            },
                        }}
                    >
                        📄 {r}
                    </Button>
                ))}
            </Paper>

            {/* Dynamic Section */}
            <Box>{renderContent()}</Box>
        </Box>
    );
};

export default StudentsReport;
