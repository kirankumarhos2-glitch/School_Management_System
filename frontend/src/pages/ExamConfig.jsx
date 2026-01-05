import React, { useState, useEffect } from "react";
import {
    Box,
    TextField,
    MenuItem,
    Checkbox,
    FormControlLabel,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Button,
    Paper,
    Typography,
    TableContainer,
    useTheme,
    Snackbar,
    Alert,

} from "@mui/material";
import API from "../api";
import Autocomplete from "@mui/material/Autocomplete";


function ExamConfig() {
    const [examType, setExamType] = useState("");
    const [examName, setExamName] = useState("");
    const [classes, setClasses] = useState([]);
    const [subjectsData, setSubjectsData] = useState([]);
    const [selectedClasses, setSelectedClasses] = useState([]);
    const [marksData, setMarksData] = useState({});
    const [errorMessage, setErrorMessage] = useState("");
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";


    const [allExamTypes] = useState(["Exam", "Test"]);
    const [allExamNames, setAllExamNames] = useState([]);

    const [defaultTotalMarks, setDefaultTotalMarks] = useState("");
    const [defaultPassingMarks, setDefaultPassingMarks] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [errorSnackbar, setErrorSnackbar] = useState(false);



   

  

    useEffect(() => {
      
        API.get("/classes")
            .then((res) => {
                setClasses(res.data);
            })
            .catch((err) => console.error("Error fetching classes:", err));
    }, []);

    useEffect(() => {
        if (!selectedClasses.length) return;

        Promise.all(
            selectedClasses.map((classId) =>
                API.get(`/exam-subjects/${classId}`)
            )
        )
            .then((responses) => {
                const allSubjects = responses.map((res, idx) => {
                    if (res.data.success === false) {
                       
                        setErrorMessage(res.data.message || "No subjects found!");
                        setErrorSnackbar(true);
                        return { classId: selectedClasses[idx], subjects: [] };
                    }
                    return {
                        classId: selectedClasses[idx],
                        subjects: res.data.subjects || [],
                    };
                });

                setSubjectsData(allSubjects);

                const updatedMarks = {};
                allSubjects.forEach((s) => {
                    updatedMarks[s.classId] = s.subjects.map((sub) => ({
                        subject: sub,
                        passing: "",
                        final: "",
                    }));
                });

                setMarksData((prev) => ({ ...prev, ...updatedMarks }));
            })
            .catch((err) => {
                console.error("Error fetching subjects:", err);
                setErrorMessage("Failed to fetch subjects.");
                setErrorSnackbar(true);
            });
    }, [selectedClasses]);

    const handleClassToggle = (cls) => {
        const isSelected = selectedClasses.includes(cls.id);

        if (isSelected) {
            // Remove class
            setSelectedClasses(selectedClasses.filter((c) => c !== cls.id));
            setMarksData((prev) => {
                const updated = { ...prev };
                delete updated[cls.id];
                return updated;
            });
        } else {
            // Add class (subjects will be fetched in useEffect)
            setSelectedClasses([...selectedClasses, cls.id]);
        }
    };


    // Handle marks change
    const handleMarksChange = (className, index, field, value) => {
        const updated = [...marksData[className]];
        updated[index][field] = value;
        setMarksData((prev) => ({
            ...prev,
            [className]: updated,
        }));
    };

    // Edit subject row (example: just alert for now)
    const handleEdit = (className, index) => {
        alert(`Editing ${marksData[className][index].subject} in ${className}`);
    };

    // Delete subject row
    const handleDelete = (className, index) => {
        const updated = [...marksData[className]];
        updated.splice(index, 1);
        setMarksData((prev) => ({
            ...prev,
            [className]: updated,
        }));
    };


useEffect(() => {
  API.get("/exam-names-autocomplete")
    .then((res) => {
      console.log("API response:", res.data);

      // Parse and flatten all exam name arrays
      const names = res.data.names
        ?.map((n) => {
          try {
            return JSON.parse(n); // each string becomes an array
          } catch (e) {
            return [];
          }
        })
        .flat() || [];

      // Remove duplicates
      const uniqueNames = [...new Set(names)];

      setAllExamNames(uniqueNames);
    })
    .catch(() => setAllExamNames([]));
}, []);




    // Auto-apply default marks when values change
    useEffect(() => {
        if (!defaultTotalMarks && !defaultPassingMarks) return;

        setMarksData((prev) => {
            const updated = { ...prev };

            Object.keys(updated).forEach((cls) => {
                updated[cls] = updated[cls].map((s) => ({
                    ...s,
                    final: defaultTotalMarks || s.final,
                    passing: defaultPassingMarks || s.passing,
                }));
            });

            return updated;
        });
    }, [defaultTotalMarks, defaultPassingMarks]);

    // Apply default marks to all selected classes/subjects
    const handleNext = () => {
        if (!defaultTotalMarks && !defaultPassingMarks) {
            alert("Please enter default marks first.");
            return;
        }

        const updated = { ...marksData };

        Object.keys(updated).forEach((cls) => {
            updated[cls] = updated[cls].map((s) => ({
                ...s,
                final: defaultTotalMarks || s.final,
                passing: defaultPassingMarks || s.passing,
            }));

            
        });

        setMarksData(updated);
    };



    const handleSaveMarks = async () => {
 
        if (!examType) {
            setErrorMessage("Exam Type is required!");
            setErrorSnackbar(true);
            return;
        }

        if (!examName) {
            setErrorMessage("Exam Name is required!");
            setErrorSnackbar(true);
            return;
        }


        // if (allExamNames.includes(examName)) {
        //     setErrorMessage(`Exam "${examName}" already exists for ${examType}!`);
        //     setErrorSnackbar(true);
        //     return;
        // }

        if (!Object.keys(marksData).length) {
               setErrorMessage("Exam Type is required!");
            setErrorSnackbar(true);
            return;
            }

        const hasEmpty = Object.values(marksData).some((subjects) =>
            subjects.some((s) => !s.final || !s.passing)
        );

        if (hasEmpty) {
            setErrorMessage("All Total Marks and Passing Marks are required!");
            setErrorSnackbar(true);
            return;
        }



        const updatedMarksData = { ...marksData };
        Object.keys(updatedMarksData).forEach((cls) => {
            updatedMarksData[cls] = updatedMarksData[cls].map((s) => ({
                ...s,
                final: defaultTotalMarks || s.final,
                passing: defaultPassingMarks || s.passing,
            }));
        });


        const payload = Object.keys(updatedMarksData).map((cls) => {
            const classObj = classes.find((c) => c.classname === cls);
            return {
                class_id: classObj?.id || cls,
                exam_type: [examType],
                exam_name: [examName],
                subjects_with_marks: [
                    updatedMarksData[cls].map((s) => ({
                        subject_id: subjectsData.find((sub) => sub.subject === s.subject)?.id || s.subject,
                        min: Number(s.passing),
                        max: Number(s.final),
                        // marks: Number(s.marks || 0), // if marks are allotted later, default 0
                    })),
                ],
            };
        })[0];

   
        try {
            await API.post("/exam-config", payload)
            ; 
            setOpenSnackbar(true);

            setExamType("");
            setExamName("");
            setSelectedClasses([]);
            setMarksData({});
            setDefaultTotalMarks("");
            setDefaultPassingMarks("");
        } catch (err) {
            console.error("Error saving marks:", err);
            setErrorSnackbar(true);
        }
    };



    const inputStyle = {
        mb: 2,
        "& .MuiOutlinedInput-root": {
            borderRadius: "30px",
            backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
            "& fieldset": { borderColor: isDark ? "white" : "#7b1fa2" },
            "&:hover fieldset": { borderColor: "#7b1fa2" },
            "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
        },
        "& .MuiInputBase-input": {
            fontFamily: "Poppins, sans-serif",
            padding: "10px 14px",
        },
        "& .MuiSelect-select": {
            fontFamily: "Poppins, sans-serif",
            padding: "10px 14px",
        },
        "& .MuiInputLabel-root": {
            fontFamily: "Poppins, sans-serif",
            "&.Mui-focused": { color: "#7b1fa2" },
        },
        "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
    };

    return (
        <Box sx={{ p: 3 }}>
            <Paper sx={{ p: 3, borderRadius: "16px" }}>
                {/* Exam/Test selectors */}
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 2,
                        mb: 3,
                    }}
                >
                    <TextField
                        required
                        select
                        label="Exam/Test Type"
                        value={examType}
                        onChange={(e) => setExamType(e.target.value)}
                        sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
                        InputLabelProps={{
                            sx: {
                                fontFamily: "Poppins, sans-serif",
                                top: "-13%",
                                "&.Mui-focused": { color: "#7b1fa2" },
                            },
                        }}
                    >
                        <MenuItem value="">Select Type</MenuItem>
                        {allExamTypes.map((t, idx) => (
                            <MenuItem key={idx} value={t}>
                                {t}
                            </MenuItem>
                        ))}
                    </TextField>

                    <Autocomplete
                        freeSolo
                        options={allExamNames}
                        value={examName || ""}
                        onChange={(e, newValue) => setExamName(newValue || "")}
                        onInputChange={(e, newValue) => setExamName(newValue || "")}
                        sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle}}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                required
                                label="Exam/Test Name"
                                placeholder="Enter exam/test name"
                                size="small"
                                InputLabelProps={{
                                    sx: {
                                        fontFamily: "Poppins, sans-serif",
                                        top: "-1%", // 🔽 slightly lower than before
                                        "&.Mui-focused": { color: "#7b1fa2" },
                                   
                                        
                                    },
                                }}
                                InputProps={{
                                    ...params.InputProps,
                                    sx: {
                                        "& input::placeholder": {
                                            transform: "translateY(2px)", // 🔽 moves placeholder down
                                            fontSize: "1rem",
                                        },
                                    },
                                }}
                            />
                        )}
                    />


                </Box>


                {/* Classes checkboxes */}
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
                    {Array.from(new Map(classes.map(c => [c.name, c])).values()).map((cls) => (
                        <FormControlLabel
                            key={cls.id}
                            control={
                                <Checkbox
                                    checked={selectedClasses.includes(cls.id)}
                                    onChange={() => handleClassToggle(cls)}
                                    disabled={
                                        selectedClasses.length > 0 && !selectedClasses.includes(cls.id)
                                    }
                                />
                            }
                            label={`${cls.name}`}
                        />
                    ))}
                </Box>


              
                {/* Default Marks Inputs */}
                <Box
                    sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 2,
                        mb: 3,
                    }}
                >
                    <TextField
                        label="Total Marks"
                        type="number"
                        value={defaultTotalMarks}
                        onChange={(e) => setDefaultTotalMarks(e.target.value)}
                        sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
                        InputLabelProps={{
                            sx: {
                                fontFamily: "Poppins, sans-serif",
                                top: "-13%",
                                "&.Mui-focused": { color: "#7b1fa2" },
                            },
                        }}
                    />
                    <TextField
                        label="Passing Marks"
                        type="number"
                        value={defaultPassingMarks}
                        onChange={(e) => setDefaultPassingMarks(e.target.value)}
                        sx={{ width: { xs: "100%", sm: "30%" }, ...inputStyle }}
                        InputLabelProps={{
                            sx: {
                                fontFamily: "Poppins, sans-serif",
                                top: "-13%",
                                "&.Mui-focused": { color: "#7b1fa2" },
                            },
                        }}
                    />
                </Box>


                <hr style={{
                    border: "none",
                    borderTop: `3px solid ${isDark ? "#666" : "#7b1fa2"}`,
                    margin: "20px 0",
                }}></hr>

                {/* Tables for each class */}
                {selectedClasses.map((cls) => (
                    <Box key={cls} sx={{ mb: 4 }}>
                        <Typography variant="h6" sx={{ mb: 2 }} color={isDark ? "#666" : "#7b1fa2"}>
                            Class {cls.name} - Subjects
                        </Typography>

                        <TableContainer
                            component={Paper}
                            elevation={3}
                            sx={{ borderRadius: 3, overflowX: "auto", width: "100%" }}
                        >
                            <Table
                                sx={{
                                    minWidth: 900,
                                    "& thead th": {
                                        backgroundColor: isDark ? "#2c2f3e" : "#f0e7e3ff",
                                        fontWeight: "bold",
                                        padding: "6px 10px",
                                    },
                                    "& tbody td": {
                                        padding: "10px 10px",
                                        backgroundColor: isDark ? "#1d1d20ff" : "",
                                        fontSize: "0.85rem",
                                    },
                                }}
                            >
                                <TableHead>
                                    <TableRow>
                                        {["Subject", "Total Marks", "Passing Marks"].map(
                                            (head, i) => (
                                                <TableCell key={i}>
                                                    <Typography
                                                        fontWeight={550}
                                                        color={isDark ? "white" : "black"}
                                                        fontSize={14}
                                                    >
                                                        {head}
                                                    </Typography>
                                                </TableCell>
                                            )
                                        )}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {marksData[cls]?.map((row, idx) => (
                                        <TableRow key={idx} hover>
                                            <TableCell>{row.subject}</TableCell>
                                            <TableCell>
                                                <TextField
                                                    value={row.final}
                                                    onChange={(e) =>
                                                        handleMarksChange(cls, idx, "final", e.target.value)
                                                    }
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <TextField
                                                    value={row.passing}
                                                    onChange={(e) =>
                                                        handleMarksChange(cls, idx, "passing", e.target.value)
                                                    }
                                                    size="small"
                                                />
                                            </TableCell>
                                       
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                            <Button
                                variant="contained"
                                sx={{
                                    bgcolor: "#6366f1",
                                    textTransform: "none",
                                    borderRadius: "25px",
                                    px: 4,
                                    fontFamily: "Poppins",
                                    "&:hover": { bgcolor: "#4f46e5" },
                                }}
                                onClick={handleSaveMarks}
                            >
                                Save Marks
                            </Button>
                        </Box>
                    </Box>
                ))}
            </Paper>

            <Snackbar
                open={openSnackbar}
                autoHideDuration={3000}
                onClose={() => setOpenSnackbar(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert
                    onClose={() => setOpenSnackbar(false)}
                    severity="success"
                    sx={{ width: "100%" }}
                >
                    Marks saved successfully!
                </Alert>
            </Snackbar>

            <Snackbar
                open={errorSnackbar}
                autoHideDuration={3000}
                onClose={() => setErrorSnackbar(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert
                    onClose={() => setErrorSnackbar(false)}
                    severity="error"
                    sx={{ width: "100%" }}
                >
                  {errorMessage || "Something went wrong. Please try again!"}
                </Alert>
            </Snackbar>


        </Box>
    );
}
export default ExamConfig;
