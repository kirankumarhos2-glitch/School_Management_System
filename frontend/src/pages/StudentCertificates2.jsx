import React, { useEffect, useState, useRef } from "react";
import API from "../api";
import {
    Box,
    Grid,
    Paper,
    Typography,
    TextField,
    MenuItem,
    Button,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    IconButton,
    InputAdornment,
    Dialog,
    DialogTitle,
    DialogContent,
    Stack,
    Tooltip,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Add, Delete, Edit, Search, Visibility, UploadFile } from "@mui/icons-material";
import dayjs from "dayjs";
import axios from "axios";
import RefreshIcon from "@mui/icons-material/Refresh";

const CERT_TYPES = [
    { value: "Exam Certificate", label: "Exam Certificate" },
    { value: "Transfer Certificate", label: "Transfer Certificate" },
    { value: "Activity Certificate", label: "Activity Certificate" },
];

export default function StudentCertificates() {
    const theme = useTheme();
    const isDark = theme.palette.mode === "dark";

    const inputStyle = {
        mb: 2,
        "& .MuiOutlinedInput-root": {
            borderRadius: "30px",
            backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
            "& fieldset": { borderColor: isDark ? "#ffffff" : "#7b1fa2" },
            "&:hover fieldset": { borderColor: "#7b1fa2" },
            "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
            minHeight: "40px",           // Reduce height
            height: "40px",              // Ensures consistent height
        },
        "& .MuiInputBase-input": {
            fontFamily: "Poppins, sans-serif",
            padding: "8px 12px",         // Reduce vertical padding
        },
        "& .MuiSelect-select": {
            fontFamily: "Poppins, sans-serif",
            padding: "8px 12px",         // Reduce vertical padding for dropdowns
            width: "100%",               // Full width
            display: "flex",             // ensures alignment
            alignItems: "center",
        },
        "& .MuiInputLabel-root": {
            fontFamily: "Poppins, sans-serif",
            "&.Mui-focused": { color: "#7b1fa2" },
        },
        "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
        "& .MuiSelect-outlined": { borderRadius: "30px" },
    };

    const [form, setForm] = useState({
        certificateName: "",
        studentId: "",
        date: dayjs().format("YYYY-MM-DD"),
        studentName: "",
        schoolName: "",
        schoolAddress: "",
        bodyText: "",
        adminSign: "",
        sign: "",
        principalSign: "",
        backgroundImage: null,
        dob: "",
        presentAddress: "",
        guardian: "",
        created_at: dayjs().format("YYYY-MM-DD"),
        admissionNo: "",
        rollNo: "",
        className: "",
        section: "",
        gender: "",
        admissionDate: "",
        category: "",
        cast: "",
        fatherName: "",
        motherName: "",
        religion: "",
        email: "",
        phone: "",
        medicalHistory: "",
    });

    const [certificates, setCertificates] = useState([]);
    const [search, setSearch] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [viewing, setViewing] = useState(null);
    // const [dialogOpen, setDialogOpen] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const STORAGE_KEY = "student_certificates_v3";
    const previewRef = useRef();
    const fileInputRef = useRef();

    const fetchStudentDetails = async () => {
        try {
            const res = await API.get(`/student-details/${form.studentId}`);
            const data = res.data;

            setForm({
                ...form,
                studentName: data.student_name || "",
                dob: data.dob || "",
                className: data.class_name || "",
                section: data.section || "",
                gender: data.gender || "",
                
            });
        } catch (err) {
            console.error("Error fetching student details:", err);
        }
    };

    useEffect(() => {
        if (!form.studentId) return;
        fetchStudentDetails();
    }, [form.studentId])


    function resetForm() {
        setForm({
            certificateName: "",
            studentId: "",
            date: dayjs().format("YYYY-MM-DD"),
            studentName: "",
            schoolName: "",
            schoolAddress: "",
            bodyText: "",
            adminSign: "",
            sign: "",
            principalSign: "",
            backgroundImage: null,
            dob: "",
            presentAddress: "",
            guardian: "",
            created_at: dayjs().format("YYYY-MM-DD"),
            admissionNo: "",
            rollNo: "",
            className: "",
            section: "",
            gender: "",
            admissionDate: "",
            category: "",
            cast: "",
            fatherName: "",
            motherName: "",
            religion: "",
            email: "",
            phone: "",
            medicalHistory: "",
        });
        setEditingId(null);
    }

    const handleFullRefresh = () => {
        fetchStudentDetails();
        resetForm();
        setSearch();
        handleApply();

    };

    useEffect(() => {
        if (!form.studentId) return;
        const saved = localStorage.getItem("studentAdmissionData");
        if (!saved) return;
        try {
            const studentData = JSON.parse(saved);
            if (studentData.studentId === form.studentId) {
                const updated = {
                    ...form,
                    studentName: `${studentData.firstName || ""} ${studentData.lastName || ""}`.trim(),
                    dob: studentData.dob || "",
                    presentAddress: studentData.address || "",
                    guardian: studentData.guardianName || "",
                    admissionNo: studentData.studentId || "",
                    rollNo: studentData.rollNo || "",
                    className: studentData.currentClass || "",
                    section: studentData.section || "",
                    gender: studentData.gender || "",
                    admissionDate: studentData.admissionDate || "",
                    category: studentData.category || "",
                    cast: studentData.cast || "",
                    fatherName: studentData.fatherName || "",
                    motherName: studentData.motherName || "",
                    religion: studentData.religion || "",
                    email: studentData.email || "",
                    phone: studentData.FatherContact || studentData.phone || "",
                    medicalHistory: studentData.medicalHistory || "",
                };
                const autoBody = `This is to certify that [name] has born on [dob] and have following details
Present Address [present_address] Guardian [guardian] Admission No [admission_no]
Roll No [roll_no] [class] [section] Gender [gender] Admission Date [admission_date]
Category [category] Cast [cast] Father Name [father_name] Mother Name [mother_name]
Religion [religion] Email [email] Phone [phone]
Medical History [Medical History]
We wish best of luck for future endeavors.`;
                setForm({ ...updated, bodyText: autoBody });
            }
        } catch (e) {
            console.error("Error parsing studentAdmissionData", e);
        }
    }, [form.studentId]);

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((s) => ({ ...s, [name]: value }));
    }

    function handleApply(e) {
        e.preventDefault();

        if (!form.certificateName || !form.studentName || !form.schoolName) {
            alert("Please fill all required fields (Certificate, Student, School Name).");
            return;
        }

        const certData = { ...form }; // object to store/send

        if (editingId) {
            // Update locally
            setCertificates((prev) =>
                prev.map((c) => (c.id === editingId ? { ...c, ...certData, updatedAt: Date.now() } : c))
            );
        } else {
            const newCert = { id: "cert_" + Date.now(), ...certData, createdAt: Date.now() };
            setCertificates((prev) => [newCert, ...prev]);
        }

        // Save to localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(
            editingId
                ? certificates.map((c) => (c.id === editingId ? { ...c, ...certData, updatedAt: Date.now() } : c))
                : [{ id: "cert_" + Date.now(), ...certData, createdAt: Date.now() }, ...certificates]
        ));

        // Send to backend via Axios
        axios.post("/api/certificates", certData)
            .then((res) => {
                console.log("Certificate saved to server:", res.data);
            })
            .catch((err) => {
                console.error("Error saving certificate to backend:", err);
            });

        resetForm();
    }

    function handleEdit(cert) {
        setForm({ ...cert });
        setEditingId(cert.id);
        setDialogOpen(true);
    }

    function handleDelete(id) {
        if (window.confirm("Delete this certificate?")) {
            setCertificates((prev) => prev.filter((c) => c.id !== id));
        }
    }

    const filtered = certificates.filter((c) => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
            (c.certificateName || "").toLowerCase().includes(s) ||
            (c.studentName || "").toLowerCase().includes(s) ||
            (c.studentId || "").toLowerCase().includes(s)
        );
    });

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (file) convertToBase64(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) convertToBase64(file);
    };

    const convertToBase64 = (file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            setForm((s) => ({ ...s, backgroundImage: reader.result }));
        };
        reader.readAsDataURL(file);
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
        else if (e.type === "dragleave") setDragActive(false);
    };

    const placeholderFields = [
        "name",
        "dob",
        "present_address",
        "guardian",
        "created_at",
        "admission_no",
        "roll_no",
        "class",
        "section",
        "gender",
        "admission_date",
        "category",
        "cast",
        "father_name",
        "mother_name",
        "religion",
        "email",
        "phone",
        "Medical History",
    ];
    const handlePrint = (cert) => {
        const printWindow = window.open("", "PRINT", "height=800,width=1000");
        const bodyHtml = renderBodyText(cert).replace(/\n/g, "<br>");
        printWindow.document.write(`
    <html>
    <head>
      <title>Certificate - ${cert.studentName}</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 0;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: 'Poppins', sans-serif;
          background: #f5f5f5;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .certificate {
          position: relative;
          width: 210mm;
          height: 297mm;
          margin: 0 auto;
          background-image: url(${cert.backgroundImage || process.env.PUBLIC_URL + "/certificate_border.jpg"});
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          box-sizing: border-box;
          padding: 35mm 25mm 20mm 25mm; /* moved content slightly lower */
        }

        /* SCHOOL NAME */
        .school-name {
          text-align: center;
          font-size: 26px;
          font-weight: 800;
          color: #6b1b1b;
          margin-bottom: 8px;
        }

        .school-address {
          text-align: center;
          font-size: 12px;
          margin-bottom: 35px; /* moved slightly lower */
        }

        /* HEADER ROW */
        .top-info {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
          margin-bottom: 25px; /* extra gap below top-info */
          padding: 0 5mm;
        }

        /* BODY CONTENT */
        .body-text {
          width: 80%;
          text-align: justify;
          font-size: 14px;
          line-height: 1.6;
          white-space: pre-wrap;
          word-break: break-word;
          margin-top: 30px; /* push down slightly */
        }

        /* SIGNATURES */
        .signatures {
          width: 100%;
          display: flex;
          justify-content: space-around;
          align-items: center;
          margin-top: 200px; /* spacing below body */
          padding-top: 40px;
        }

        .signatures div {
          text-align: center;
          font-size: 14px;
          line-height: 1.4;
        }

        .signatures div::before {
          content: "";
          display: block;
          width: 100px;
          height: 1px;
          background: #000;
          margin: 0 auto 5px auto;
        }
      </style>
    </head>
    <body>
      <div class="certificate">
        <div class="school-name">${cert.schoolName || "School Name"}</div>
        <div class="school-address">${cert.schoolAddress || "School Address"}</div>

        <div class="top-info">
          <div>Student ID: ${cert.studentId}</div>
          <div><b>Certificate of Completion</b></div>
          <div>Date: ${cert.date}</div>
        </div>

        <div class="body-text">${bodyHtml}</div>

        <div class="signatures">
          <div>${cert.adminSign || "Admin"}</div>
          <div>${cert.sign || "Sign"}</div>
          <div>${cert.principalSign || "Principal"}</div>
        </div>
      </div>
    </body>
    </html>
  `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    };
    return (
        <Box sx={{ p: 2 }}>
            <Paper sx={{ p: { xs: 2, md: 3 } }}>

                <Tooltip title="Reload all" sx={{ float: "right" }}>
                    <IconButton onClick={handleFullRefresh} size="small">
                        <RefreshIcon />
                    </IconButton>
                </Tooltip>

                <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                    Add Student Certificate
                </Typography>
                <Box component="form" onSubmit={handleApply}>
                    <Grid container spacing={2}>
                        {/* Certificate Name */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth

                                name="certificateName"
                                label="Certificate Name"
                                value={form.certificateName}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            >
                                {CERT_TYPES.map((opt) => (
                                    <MenuItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        {/* Student ID */}
                        <Grid item xs={6} md={4}>
                            <TextField
                                fullWidth
                                name="studentId"
                                label="Student ID"
                                value={form.studentId}
                                onChange={handleChange}
                                required
                                placeholder="Enter Student ID"
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>
                        {/* Date */}
                        <Grid item xs={6} md={4}>
                            <TextField
                                fullWidth
                                type="date"
                                name="date"
                                label="Date"
                                value={form.date}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                                size="small"
                                sx={{ ...inputStyle, minWidth: 230 }}
                            />
                        </Grid>

                        {/* School Name */}
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="schoolName"
                                label="School Name"
                                value={form.schoolName}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* School Address */}
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                name="schoolAddress"
                                label="School Address"
                                value={form.schoolAddress}
                                onChange={handleChange}
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* Student Name */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="studentName"
                                label="Student Name"
                                value={form.studentName}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* DOB */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                type="date"
                                name="dob"
                                label="Date of Birth"
                                value={form.dob}
                                onChange={handleChange}
                                required
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                sx={{ ...inputStyle, minWidth: 230 }}

                            />
                        </Grid>

                        {/* Class */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="className"
                                label="Class"
                                value={form.className}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* Admission No */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="admissionNo"
                                label="Admission No"
                                value={form.admissionNo}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* Roll No */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="rollNo"
                                label="Roll No"
                                value={form.rollNo}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* Section */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="section"
                                label="Section"
                                value={form.section}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* Gender */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                select
                                fullWidth
                                name="gender"
                                label="Gender"
                                value={form.gender}
                                onChange={handleChange}
                                required
                                size="small"
                                sx={{ ...inputStyle, minWidth: 230 }}
                            >
                                <MenuItem value="">Select Gender</MenuItem>
                                <MenuItem value="Male">Male</MenuItem>
                                <MenuItem value="Female">Female</MenuItem>
                                <MenuItem value="Other">Other</MenuItem>
                            </TextField>
                        </Grid>
                        {/* Body Text */}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                label="Body Text"
                                minRows={6}
                                name="bodyText"
                                placeholder="Type the certificate body here (use placeholders like [name], [dob], [class], etc.)"
                                value={form.bodyText}
                                onChange={handleChange}
                                size="small"
                                sx={{
                                    "& .MuiInputBase-root": {
                                        padding: "16px",
                                        borderRadius: "12px",
                                        backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
                                    },
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#7b1fa2",
                                    },
                                    "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                        borderColor: "#7b1fa2",
                                    },
                                }}
                            />
                            <Typography variant="body2" sx={{ color: "blue", mt: 1, lineHeight: 1.6 }}>
                                Available placeholders:{" "}
                                {placeholderFields.map((f, i) => (
                                    <span key={i} style={{ marginRight: 8 }}>
                                        [{f}]
                                    </span>
                                ))}
                            </Typography>
                        </Grid>
                        {/* Signatures */}
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="adminSign"
                                label="Admin Sign"
                                value={form.adminSign}
                                onChange={handleChange}
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="sign"
                                label="Sign"
                                value={form.sign}
                                onChange={handleChange}
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                fullWidth
                                name="principalSign"
                                label="Principal Sign"
                                value={form.principalSign}
                                onChange={handleChange}
                                size="small"
                                sx={inputStyle}
                            />
                        </Grid>

                        {/* Background Upload */}
                        <Grid item xs={12}>
                            <Box
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                sx={{
                                    border: "2px dashed",
                                    borderColor: dragActive ? theme.palette.primary.main : theme.palette.grey[400],
                                    borderRadius: "30px",
                                    textAlign: "center",
                                    p: 3,
                                    cursor: "pointer",
                                    bgcolor: dragActive ? theme.palette.action.hover : "transparent",
                                }}
                                onClick={() => fileInputRef.current.click()}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    hidden
                                />
                                <UploadFile fontSize="large" color="action" />
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    Drag & drop a border image or click to upload
                                </Typography>
                                {form.backgroundImage && (
                                    <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
                                        <img
                                            src={form.backgroundImage}
                                            alt="preview"
                                            style={{ maxHeight: 120, borderRadius: 30, border: "1px solid #ccc" }}
                                        />
                                    </Box>
                                )}
                            </Box>
                        </Grid>

                        <Grid item xs={12} sx={{ textAlign: "right" }}>
                            <Button variant="contained" type="submit">
                                Apply
                            </Button>
                            <Button sx={{ ml: 1 }} onClick={resetForm}>
                                Reset
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>

            {/* === Certificate Table === */}
            <Paper sx={{ p: 2, mt: 3 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={2}
                >
                    <Typography variant="h6">Student Certificate List</Typography>
                    <TextField
                        size="small"
                        placeholder="Search by certificate / student / ref"
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search />
                                </InputAdornment>
                            ),
                        }}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </Stack>

                <Table sx={{ mt: 2 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>Preview</TableCell>
                            <TableCell>Certificate Name</TableCell>
                            <TableCell>Student Name</TableCell>
                            <TableCell>Student ID</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    No certificates yet.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filtered.map((c) => (
                                <TableRow key={c.id}>
                                    <TableCell>
                                        <Box
                                            sx={{
                                                width: 120,
                                                height: 80,
                                                backgroundImage: `url(${c.backgroundImage ||
                                                    process.env.PUBLIC_URL + "/certificate_border.jpg"
                                                    })`,
                                                backgroundSize: "cover",
                                                backgroundPosition: "center",
                                                borderRadius: 1,
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell>{c.certificateName}</TableCell>
                                    <TableCell>{c.studentName}</TableCell>
                                    <TableCell>{c.studentId}</TableCell>
                                    <TableCell>{c.date}</TableCell>
                                    <TableCell>
                                        <Box display="flex" justifyContent="center" gap={1}>
                                            {/* View Button */}
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    fontSize: "0.7rem",
                                                    minWidth: 55,
                                                    px: 0.5,
                                                    backgroundColor: "rgba(24, 144, 255, 1)", // Primary blue
                                                    color: "#fff",
                                                    borderColor: "rgba(24, 144, 255, 1)",
                                                    '&:hover': {
                                                        backgroundColor: "rgba(24, 144, 255, 1)",
                                                        borderColor: "rgba(24, 144, 255, 1)"
                                                    }
                                                }}
                                                onClick={() => setViewing(c)}
                                            >
                                                View
                                            </Button>

                                            {/* Edit Button */}
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    fontSize: "0.7rem",
                                                    minWidth: 55,
                                                    px: 0.5,
                                                    backgroundColor: "rgba(148, 115, 255, 1)", // Purple
                                                    color: "#fff",
                                                    borderColor: "rgba(148, 115, 255, 1)",
                                                    '&:hover': {
                                                        backgroundColor: "rgba(148, 115, 255, 1)",
                                                        borderColor: "rgba(148, 115, 255, 1)"
                                                    }
                                                }}
                                                onClick={() => handleEdit(c)}
                                            >
                                                Edit
                                            </Button>

                                            {/* Delete Button */}
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    fontSize: "0.7rem",
                                                    minWidth: 55,
                                                    px: 0.5,
                                                    backgroundColor: "rgba(255, 77, 79, 1)", // Red
                                                    color: "#fff",
                                                    borderColor: "rgba(255, 77, 79, 1)",
                                                    '&:hover': {
                                                        backgroundColor: "rgba(255, 77, 79, 1)",
                                                        borderColor: "rgba(255, 77, 79, 1)"
                                                    }
                                                }}
                                                onClick={() => handleDelete(c.id)}
                                            >
                                                Delete
                                            </Button>
                                        </Box>
                                    </TableCell>

                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </Paper>

            {/* === Preview Dialog === */}
            <Dialog
                open={Boolean(viewing)}
                onClose={() => setViewing(null)}
                fullWidth
                maxWidth="lg"
            >
                <DialogTitle>
                    Certificate Preview
                    <Box sx={{ float: "right" }}>
                        <Button onClick={() => setViewing(null)}>Close</Button>
                    </Box>
                    <Button
                        variant="contained"
                        color="primary"
                        sx={{ ml: 2 }}
                        onClick={() => handlePrint(viewing)}
                    >
                        Print
                    </Button>

                </DialogTitle>
                <DialogContent dividers>
                    {viewing && (
                        <Box
                            ref={previewRef}
                            sx={{
                                p: 2,
                                width: "100%",
                                minHeight: 600,
                                backgroundImage: `url(${viewing.backgroundImage ||
                                    process.env.PUBLIC_URL + "/certificate_border.jpg"
                                    })`,
                                backgroundRepeat: "no-repeat",
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                                textAlign: "center",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <Box sx={{ width: { xs: "95%", md: "80%" } }}>
                                <Typography
                                    variant="h3"
                                    sx={{ fontWeight: 800, color: "#6b1b1b" }}
                                >
                                    {viewing.schoolName || "School Name"}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{
                                        mb: 3,
                                        maxWidth: 400,
                                        mx: "auto",
                                        lineHeight: 1.3,
                                    }}
                                >
                                    {viewing.schoolAddress || "School Address"}
                                </Typography>

                                <Grid
                                    container
                                    spacing={1}
                                    sx={{
                                        mt: 4,
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Grid item xs={4} sx={{ textAlign: "left" }}>
                                        <Typography>Student ID: {viewing.studentId}</Typography>
                                    </Grid>
                                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                                        <Typography>To Whomsoever It May Concern</Typography>
                                    </Grid>
                                    <Grid item xs={4} sx={{ textAlign: "right" }}>
                                        <Typography>Date: {viewing.date}</Typography>
                                    </Grid>
                                </Grid>

                                <Box
                                    sx={{
                                        mt: 4,
                                        maxWidth: 600,
                                        width: "100%",
                                        mx: "auto",
                                        textAlign: "left",
                                    }}
                                >
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            whiteSpace: "pre-wrap",
                                            wordWrap: "break-word",
                                            lineHeight: 1.6,
                                        }}
                                    >
                                        {renderBodyText(viewing)}
                                    </Typography>
                                </Box>

                                <Grid
                                    container
                                    spacing={2}
                                    sx={{
                                        mt: 8,
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                                        <Typography>............................</Typography>
                                        <Typography>{viewing.adminSign || "Admin"}</Typography>
                                    </Grid>
                                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                                        <Typography>............................</Typography>
                                        <Typography>{viewing.sign || "Sign"}</Typography>
                                    </Grid>
                                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                                        <Typography>............................</Typography>
                                        <Typography>{viewing.principalSign || "Principal"}</Typography>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
            </Dialog>
            {/* ...same as your existing table & dialog JSX, unchanged */}
        </Box>
    );
}
/* === Helper to replace placeholders dynamically === */
function renderBodyText(cert) {
    let template =
        cert.bodyText ||
        `This is to certify that [name] has born on [dob] and have following details
Present Address [present_address] Guardian [guardian] Admission No [admission_no]
Roll No [roll_no] [class] [section] Gender [gender] Admission Date [admission_date]
Category [category] Cast [cast] Father Name [father_name] Mother Name [mother_name]
Religion [religion] Email [email] Phone [phone]
Medical History [Medical History] has completed [course]
We wish best of luck for future endeavors.`;

    const replacements = {
        name: cert.studentName || "",
        dob: cert.dob || "",
        present_address: cert.presentAddress || "",
        guardian: cert.guardian || "",
        created_at: cert.created_at || "",
        admission_no: cert.admissionNo || "",
        roll_no: cert.rollNo || "",
        class: cert.className || "",
        section: cert.section || "",
        gender: cert.gender || "",
        admission_date: cert.admissionDate || "",
        category: cert.category || "",
        cast: cert.cast || "",
        father_name: cert.fatherName || "",
        mother_name: cert.motherName || "",
        religion: cert.religion || "",
        email: cert.email || "",
        phone: cert.phone || "",
        "Medical History": cert.medicalHistory || "",
        course: cert.course || "",
    };

    Object.entries(replacements).forEach(([k, v]) => {
        const regex = new RegExp(`\\[${k}\\]`, "gi");
        template = template.replace(regex, v);
    });

    return template;
}


// import React, { useEffect, useState, useRef } from "react";
// import {
//     Box,
//     Grid,
//     Paper,
//     Typography,
//     TextField,
//     MenuItem,
//     Button,
//     Table,
//     TableHead,
//     TableRow,
//     TableCell,
//     TableBody,
//     IconButton,
//     InputAdornment,
//     Dialog,
//     DialogTitle,
//     DialogContent,
//     Stack,
//     Tooltip,
// } from "@mui/material";
// import { useTheme } from "@mui/material/styles";
// import {
//     Add,
//     Delete,
//     Edit,
//     Search,
//     Visibility,
//     UploadFile,
// } from "@mui/icons-material";
// import dayjs from "dayjs";

// const CERT_TYPES = [
//     { value: "Exam Certificate", label: "Exam Certificate" },
//     { value: "Transfer Certificate", label: "Transfer Certificate" },
//     { value: "Activity Certificate", label: "Activity Certificate" },
// ];

// export default function StudentCertificates() {
//     const theme = useTheme();
//     const isDark = theme.palette.mode === "dark";

//     const inputStyle = {
//     mb: 2,
//     "& .MuiOutlinedInput-root": {
//         borderRadius: "50px", // Fully rounded
//         backgroundColor: isDark ? theme.palette.background.default : "#ffffff",
//         "& fieldset": { borderColor: isDark ? "#ffffff" : "#7b1fa2" },
//         "&:hover fieldset": { borderColor: "#7b1fa2" },
//         "&.Mui-focused fieldset": { borderColor: "#7b1fa2" },
//     },
//     "& .MuiInputBase-input": {
//         fontFamily: "Poppins, sans-serif",
//         padding: "12px 16px", // extra padding for rounded look
//     },
//     "& .MuiSelect-select": {
//         fontFamily: "Poppins, sans-serif",
//         padding: "12px 16px",
//     },
//     "& .MuiInputLabel-root": {
//         fontFamily: "Poppins, sans-serif",
//         "&.Mui-focused": { color: "#7b1fa2" },
//     },
//     "& .MuiMenuItem-root": { fontFamily: "Poppins, sans-serif" },
//     "& .MuiSelect-outlined": {
//     borderRadius: "50px",
// }

// };

//     const [form, setForm] = useState({
//         certificateName: "",
//         studentId: "",
//         date: dayjs().format("YYYY-MM-DD"),
//         studentName: "",
//         schoolName: "",
//         schoolAddress: "",
//         bodyText: "",
//         adminSign: "",
//         sign: "",
//         principalSign: "",
//         backgroundImage: null,
//         dob: "",
//         presentAddress: "",
//         guardian: "",
//         created_at: dayjs().format("YYYY-MM-DD"),
//         admissionNo: "",
//         rollNo: "",
//         className: "",
//         section: "",
//         gender: "",
//         admissionDate: "",
//         category: "",
//         cast: "",
//         fatherName: "",
//         motherName: "",
//         religion: "",
//         email: "",
//         phone: "",
//         medicalHistory: "",
//     });

//     const [certificates, setCertificates] = useState([]);
//     const [search, setSearch] = useState("");
//     const [editingId, setEditingId] = useState(null);
//     const [viewing, setViewing] = useState(null);
//     const [dialogOpen, setDialogOpen] = useState(false);
//     const [dragActive, setDragActive] = useState(false);

//     const STORAGE_KEY = "student_certificates_v3";
//     const previewRef = useRef();
//     const fileInputRef = useRef();

//     useEffect(() => {
//         const raw = localStorage.getItem(STORAGE_KEY);
//         if (raw) {
//             try {
//                 setCertificates(JSON.parse(raw));
//             } catch {
//                 setCertificates([]);
//             }
//         }
//     }, []);

//     useEffect(() => {
//         localStorage.setItem(STORAGE_KEY, JSON.stringify(certificates));
//     }, [certificates]);

//     function resetForm() {
//         setForm({
//             certificateName: "",
//             studentId: "",
//             date: dayjs().format("YYYY-MM-DD"),
//             studentName: "",
//             schoolName: "",
//             schoolAddress: "",
//             bodyText: "",
//             adminSign: "",
//             sign: "",
//             principalSign: "",
//             backgroundImage: null,
//             dob: "",
//             presentAddress: "",
//             guardian: "",
//             created_at: dayjs().format("YYYY-MM-DD"),
//             admissionNo: "",
//             rollNo: "",
//             className: "",
//             section: "",
//             gender: "",
//             admissionDate: "",
//             category: "",
//             cast: "",
//             fatherName: "",
//             motherName: "",
//             religion: "",
//             email: "",
//             phone: "",
//             medicalHistory: "",
//         });
//         setEditingId(null);
//     }

//     useEffect(() => {
//         if (!form.studentId) return;
//         const saved = localStorage.getItem("studentAdmissionData");
//         if (!saved) return;
//         try {
//             const studentData = JSON.parse(saved);
//             if (studentData.studentId === form.studentId) {
//                 const updated = {
//                     ...form,
//                     studentName: `${studentData.firstName || ""} ${studentData.lastName || ""}`.trim(),
//                     dob: studentData.dob || "",
//                     presentAddress: studentData.address || "",
//                     guardian: studentData.guardianName || "",
//                     admissionNo: studentData.studentId || "",
//                     rollNo: studentData.rollNo || "",
//                     className: studentData.currentClass || "",
//                     section: studentData.section || "",
//                     gender: studentData.gender || "",
//                     admissionDate: studentData.admissionDate || "",
//                     category: studentData.category || "",
//                     cast: studentData.cast || "",
//                     fatherName: studentData.fatherName || "",
//                     motherName: studentData.motherName || "",
//                     religion: studentData.religion || "",
//                     email: studentData.email || "",
//                     phone: studentData.FatherContact || studentData.phone || "",
//                     medicalHistory: studentData.medicalHistory || "",
//                 };
//                 const autoBody = `This is to certify that [name] has born on [dob] and have following details
// Present Address [present_address] Guardian [guardian] Admission No [admission_no]
// Roll No [roll_no] [class] [section] Gender [gender] Admission Date [admission_date]
// Category [category] Cast [cast] Father Name [father_name] Mother Name [mother_name]
// Religion [religion] Email [email] Phone [phone]
// Medical History [Medical History]
// We wish best of luck for future endeavors.`;
//                 setForm({ ...updated, bodyText: autoBody });
//             }
//         } catch (e) {
//             console.error("Error parsing studentAdmissionData", e);
//         }
//     }, [form.studentId]);

//     function handleChange(e) {
//         const { name, value } = e.target;
//         setForm((s) => ({ ...s, [name]: value }));
//     }

//     function handleApply(e) {
//         e.preventDefault();
//         if (!form.certificateName || !form.studentName || !form.schoolName) {
//             alert("Please fill all required fields (Certificate, Student, School Name).");
//             return;
//         }
//         if (editingId) {
//             setCertificates((prev) =>
//                 prev.map((c) =>
//                     c.id === editingId ? { ...c, ...form, updatedAt: Date.now() } : c
//                 )
//             );
//             setEditingId(null);
//         } else {
//             const newCert = { id: "cert_" + Date.now(), ...form, createdAt: Date.now() };
//             setCertificates((prev) => [newCert, ...prev]);
//         }
//         resetForm();
//     }

//     function handleEdit(cert) {
//         setForm({ ...cert });
//         setEditingId(cert.id);
//         setDialogOpen(true);
//     }

//     function handleDelete(id) {
//         if (window.confirm("Delete this certificate?")) {
//             setCertificates((prev) => prev.filter((c) => c.id !== id));
//         }
//     }

//     const filtered = certificates.filter((c) => {
//         if (!search) return true;
//         const s = search.toLowerCase();
//         return (
//             (c.certificateName || "").toLowerCase().includes(s) ||
//             (c.studentName || "").toLowerCase().includes(s) ||
//             (c.studentId || "").toLowerCase().includes(s)
//         );
//     });

//     const handleFileSelect = (e) => {
//         const file = e.target.files?.[0];
//         if (file) convertToBase64(file);
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         setDragActive(false);
//         const file = e.dataTransfer.files?.[0];
//         if (file) convertToBase64(file);
//     };

//     const convertToBase64 = (file) => {
//         const reader = new FileReader();
//         reader.onloadend = () => {
//             setForm((s) => ({ ...s, backgroundImage: reader.result }));
//         };
//         reader.readAsDataURL(file);
//     };

//     const handleDrag = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
//         else if (e.type === "dragleave") setDragActive(false);
//     };

//     const placeholderFields = [
//         "name",
//         "dob",
//         "present_address",
//         "guardian",
//         "created_at",
//         "admission_no",
//         "roll_no",
//         "class",
//         "section",
//         "gender",
//         "admission_date",
//         "category",
//         "cast",
//         "father_name",
//         "mother_name",
//         "religion",
//         "email",
//         "phone",
//         "Medical History",
//     ];

//     return (
//         <Box sx={{ p: 2 }}>
//             {/* === Header & Form === */}
//             <Paper sx={{ p: { xs: 1.5, md: 3 } }}>
//                 <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
//                     Add Student Certificate
//                 </Typography>

//                 <Box component="form" onSubmit={handleApply}>
//                     <Grid container spacing={2}>
//                         {/* Row 1 */}
//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="certificateName"
//                                 label="Certificate Name"
//                                 value={form.certificateName}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                             >
//                                 {CERT_TYPES.map((opt) => (
//                                     <MenuItem key={opt.value} value={opt.value}>
//                                         {opt.label}
//                                     </MenuItem>
//                                 ))}
//                             </TextField>
//                         </Grid>
//                         <Grid item xs={6} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="studentId"
//                                 label="Student ID"
//                                 value={form.studentId}
//                                 onChange={handleChange}
//                                 size="small"
//                                 required
//                                 placeholder="Enter Student ID"
//                             />
//                         </Grid>
//                         <Grid item xs={6} md={4}>
//                             <TextField
//                                 fullWidth
//                                 type="date"
//                                 name="date"
//                                 label="Date"
//                                 value={form.date}
//                                 onChange={handleChange}
//                                 InputLabelProps={{ shrink: true }}
//                                 size="small"
//                             />
//                         </Grid>

//                         {/* Row 2 */}
//                         <Grid item xs={12} md={6}>
//                             <TextField
//                                 fullWidth
//                                 name="schoolName"
//                                 label="School Name"
//                                 value={form.schoolName}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                             />
//                         </Grid>
//                         <Grid item xs={12} md={6}>
//                             <TextField
//                                 fullWidth
//                                 name="schoolAddress"
//                                 label="School Address"
//                                 value={form.schoolAddress}
//                                 onChange={handleChange}
//                                 size="small"
//                             />
//                         </Grid>

//                         {/* Row 3 */}
//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="studentName"
//                                 label="Student Name"
//                                 value={form.studentName}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="dob"
//                                 label="Date of Birth"
//                                 type="date"
//                                 value={form.dob}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 InputLabelProps={{ shrink: true }}
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>


//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="class"
//                                 label="Class"
//                                 value={form.class}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="admissionNo"
//                                 label="Admission No"
//                                 value={form.admission_no}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="createdAt"
//                                 label="Created At"
//                                 value={form.created_at}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="rollNo"
//                                 label="Roll No"
//                                 value={form.rollNo}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="section"
//                                 label="Section"
//                                 value={form.section}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="academicYear"
//                                 label="Academic Year"
//                                 value={form.academicYear}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             />
//                         </Grid>

//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 select
//                                 fullWidth
//                                 name="gender"
//                                 label="Gender"
//                                 value={form.gender}
//                                 onChange={handleChange}
//                                 required
//                                 size="small"
//                                 sx={{ minHeight: 56 }}
//                             >
//                                 <MenuItem value="">Select Gender</MenuItem>
//                                 <MenuItem value="Male">Male</MenuItem>
//                                 <MenuItem value="Female">Female</MenuItem>
//                                 <MenuItem value="Other">Other</MenuItem>
//                             </TextField>
//                         </Grid>


//                         {/* <Grid item xs={12} md={4}>
//                             <Box
//                                 onDragEnter={handleDrag}
//                                 onDragLeave={handleDrag}
//                                 onDragOver={handleDrag}
//                                 onDrop={handleDrop}
//                                 sx={{
//                                     border: "2px dashed",
//                                     borderColor: dragActive
//                                         ? theme.palette.primary.main
//                                         : theme.palette.grey[400],
//                                     borderRadius: 1,
//                                     textAlign: "center",
//                                     p: 1.5,
//                                     height: 56,
//                                     display: "flex",
//                                     alignItems: "center",
//                                     justifyContent: "center",
//                                     cursor: "pointer",
//                                     bgcolor: dragActive ? theme.palette.action.hover : "transparent",
//                                 }}
//                                 onClick={() => fileInputRef.current.click()}
//                             >
//                                 <input
//                                     type="file"
//                                     accept="image/*"
//                                     ref={fileInputRef}
//                                     onChange={handleFileSelect}
//                                     hidden
//                                 />
//                                 <Typography variant="body2">Upload Student Photo</Typography>
//                             </Box>
//                         </Grid> */}

//                         {/* Body Text */}
//                         <Grid item xs={12}>
//                             <TextField
//                                 fullWidth
//                                 multiline
//                                 rows={4}
//                                 name="bodyText"
//                                 label="Body Text"
//                                 placeholder="Use placeholders like [name], [dob], [class], etc."
//                                 value={form.bodyText}
//                                 onChange={handleChange}
//                                 size="small"
//                             />
//                             <Typography
//                                 variant="body2"
//                                 sx={{ color: "blue", mt: 1, lineHeight: 1.6 }}
//                             >
//                                 Available placeholders:{" "}
//                                 {placeholderFields.map((f, i) => (
//                                     <span key={i} style={{ marginRight: 8 }}>
//                                         [{f}]
//                                     </span>
//                                 ))}
//                             </Typography>
//                         </Grid>

//                         {/* Signatures */}
//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="adminSign"
//                                 label="Admin Sign"
//                                 value={form.adminSign}
//                                 onChange={handleChange}
//                                 size="small"
//                             />
//                         </Grid>
//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="sign"
//                                 label="Sign"
//                                 value={form.sign}
//                                 onChange={handleChange}
//                                 size="small"
//                             />
//                         </Grid>
//                         <Grid item xs={12} md={4}>
//                             <TextField
//                                 fullWidth
//                                 name="principalSign"
//                                 label="Principal Sign"
//                                 value={form.principalSign}
//                                 onChange={handleChange}
//                                 size="small"
//                             />
//                         </Grid>

//                         {/* Background Upload */}
//                         <Grid item xs={12}>
//                             <Box
//                                 onDragEnter={handleDrag}
//                                 onDragLeave={handleDrag}
//                                 onDragOver={handleDrag}
//                                 onDrop={handleDrop}
//                                 sx={{
//                                     border: "2px dashed",
//                                     borderColor: dragActive
//                                         ? theme.palette.primary.main
//                                         : theme.palette.grey[400],
//                                     borderRadius: 2,
//                                     textAlign: "center",
//                                     p: 3,
//                                     cursor: "pointer",
//                                     bgcolor: dragActive
//                                         ? theme.palette.action.hover
//                                         : "transparent",
//                                 }}
//                                 onClick={() => fileInputRef.current.click()}
//                             >
//                                 <input
//                                     type="file"
//                                     accept="image/*"
//                                     ref={fileInputRef}
//                                     onChange={handleFileSelect}
//                                     hidden
//                                 />
//                                 <UploadFile fontSize="large" color="action" />
//                                 <Typography variant="body2" sx={{ mt: 1 }}>
//                                     Drag & drop a border image or click to upload
//                                 </Typography>
//                                 {form.backgroundImage && (
//                                     <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
//                                         <img
//                                             src={form.backgroundImage}
//                                             alt="preview"
//                                             style={{
//                                                 maxHeight: 120,
//                                                 borderRadius: 8,
//                                                 border: "1px solid #ccc",
//                                             }}
//                                         />
//                                     </Box>
//                                 )}
//                             </Box>
//                         </Grid>

//                         <Grid item xs={12} sx={{ textAlign: "right" }}>
//                             <Button variant="contained" type="submit">
//                                 Apply
//                             </Button>
//                             <Button sx={{ ml: 1 }} onClick={resetForm}>
//                                 Reset
//                             </Button>
//                         </Grid>
//                     </Grid>
//                 </Box>
//             </Paper>

//             {/* === Certificate Table === */}
//             <Paper sx={{ p: 2, mt: 3 }}>
//                 <Stack
//                     direction={{ xs: "column", md: "row" }}
//                     justifyContent="space-between"
//                     alignItems="center"
//                     spacing={2}
//                 >
//                     <Typography variant="h6">Student Certificate List</Typography>
//                     <TextField
//                         size="small"
//                         placeholder="Search by certificate / student / ref"
//                         InputProps={{
//                             startAdornment: (
//                                 <InputAdornment position="start">
//                                     <Search />
//                                 </InputAdornment>
//                             ),
//                         }}
//                         value={search}
//                         onChange={(e) => setSearch(e.target.value)}
//                     />
//                 </Stack>

//                 <Table sx={{ mt: 2 }}>
//                     <TableHead>
//                         <TableRow>
//                             <TableCell>Preview</TableCell>
//                             <TableCell>Certificate Name</TableCell>
//                             <TableCell>Student Name</TableCell>
//                             <TableCell>Student ID</TableCell>
//                             <TableCell>Date</TableCell>
//                             <TableCell>Action</TableCell>
//                         </TableRow>
//                     </TableHead>
//                     <TableBody>
//                         {filtered.length === 0 ? (
//                             <TableRow>
//                                 <TableCell colSpan={6} align="center">
//                                     No certificates yet.
//                                 </TableCell>
//                             </TableRow>
//                         ) : (
//                             filtered.map((c) => (
//                                 <TableRow key={c.id}>
//                                     <TableCell>
//                                         <Box
//                                             sx={{
//                                                 width: 120,
//                                                 height: 80,
//                                                 backgroundImage: `url(${c.backgroundImage ||
//                                                     process.env.PUBLIC_URL + "/certificate_border.jpg"
//                                                     })`,
//                                                 backgroundSize: "cover",
//                                                 backgroundPosition: "center",
//                                                 borderRadius: 1,
//                                             }}
//                                         />
//                                     </TableCell>
//                                     <TableCell>{c.certificateName}</TableCell>
//                                     <TableCell>{c.studentName}</TableCell>
//                                     <TableCell>{c.studentId}</TableCell>
//                                     <TableCell>{c.date}</TableCell>
//                                     <TableCell>
//                                         <Tooltip title="View">
//                                             <IconButton size="small" onClick={() => setViewing(c)}>
//                                                 <Visibility />
//                                             </IconButton>
//                                         </Tooltip>
//                                         <Tooltip title="Edit">
//                                             <IconButton size="small" onClick={() => handleEdit(c)}>
//                                                 <Edit />
//                                             </IconButton>
//                                         </Tooltip>
//                                         <Tooltip title="Delete">
//                                             <IconButton
//                                                 size="small"
//                                                 onClick={() => handleDelete(c.id)}
//                                             >
//                                                 <Delete />
//                                             </IconButton>
//                                         </Tooltip>
//                                     </TableCell>
//                                 </TableRow>
//                             ))
//                         )}
//                     </TableBody>
//                 </Table>
//             </Paper>

//             {/* === Preview Dialog === */}
//             <Dialog
//                 open={Boolean(viewing)}
//                 onClose={() => setViewing(null)}
//                 fullWidth
//                 maxWidth="lg"
//             >
//                 <DialogTitle>
//                     Certificate Preview
//                     <Box sx={{ float: "right" }}>
//                         <Button onClick={() => setViewing(null)}>Close</Button>
//                     </Box>
//                 </DialogTitle>
//                 <DialogContent dividers>
//                     {viewing && (
//                         <Box
//                             ref={previewRef}
//                             sx={{
//                                 p: 2,
//                                 width: "100%",
//                                 minHeight: 600,
//                                 backgroundImage: `url(${viewing.backgroundImage ||
//                                     process.env.PUBLIC_URL + "/certificate_border.jpg"
//                                     })`,
//                                 backgroundRepeat: "no-repeat",
//                                 backgroundSize: "cover",
//                                 backgroundPosition: "center",
//                                 textAlign: "center",
//                                 display: "flex",
//                                 alignItems: "center",
//                                 justifyContent: "center",
//                             }}
//                         >
//                             <Box sx={{ width: { xs: "95%", md: "80%" } }}>
//                                 <Typography
//                                     variant="h3"
//                                     sx={{ fontWeight: 800, color: "#6b1b1b" }}
//                                 >
//                                     {viewing.schoolName || "School Name"}
//                                 </Typography>

//                                 <Typography
//                                     variant="body2"
//                                     sx={{
//                                         mb: 3,
//                                         maxWidth: 400,
//                                         mx: "auto",
//                                         lineHeight: 1.3,
//                                     }}
//                                 >
//                                     {viewing.schoolAddress || "School Address"}
//                                 </Typography>

//                                 <Grid
//                                     container
//                                     spacing={2}
//                                     sx={{
//                                         mt: 4,
//                                         display: "flex",
//                                         justifyContent: "space-between",
//                                         alignItems: "center",
//                                     }}
//                                 >
//                                     <Grid item xs={4} sx={{ textAlign: "left" }}>
//                                         <Typography>Student ID: {viewing.studentId}</Typography>
//                                     </Grid>
//                                     <Grid item xs={4} sx={{ textAlign: "center" }}>
//                                         <Typography>To Whomsoever It May Concern</Typography>
//                                     </Grid>
//                                     <Grid item xs={4} sx={{ textAlign: "right" }}>
//                                         <Typography>Date: {viewing.date}</Typography>
//                                     </Grid>
//                                 </Grid>

//                                 <Box
//                                     sx={{
//                                         mt: 4,
//                                         maxWidth: 600,
//                                         width: "100%",
//                                         mx: "auto",
//                                         textAlign: "left",
//                                     }}
//                                 >
//                                     <Typography
//                                         variant="body1"
//                                         sx={{
//                                             whiteSpace: "pre-wrap",
//                                             wordWrap: "break-word",
//                                             lineHeight: 1.6,
//                                         }}
//                                     >
//                                         {renderBodyText(viewing)}
//                                     </Typography>
//                                 </Box>

//                                 <Grid
//                                     container
//                                     spacing={2}
//                                     sx={{
//                                         mt: 8,
//                                         display: "flex",
//                                         justifyContent: "space-between",
//                                         alignItems: "center",
//                                     }}
//                                 >
//                                     <Grid item xs={4} sx={{ textAlign: "center" }}>
//                                         <Typography>............................</Typography>
//                                         <Typography>{viewing.adminSign || "Admin"}</Typography>
//                                     </Grid>
//                                     <Grid item xs={4} sx={{ textAlign: "center" }}>
//                                         <Typography>............................</Typography>
//                                         <Typography>{viewing.sign || "Sign"}</Typography>
//                                     </Grid>
//                                     <Grid item xs={4} sx={{ textAlign: "center" }}>
//                                         <Typography>............................</Typography>
//                                         <Typography>{viewing.principalSign || "Principal"}</Typography>
//                                     </Grid>
//                                 </Grid>
//                             </Box>
//                         </Box>
//                     )}
//                 </DialogContent>
//             </Dialog>
//         </Box>
//     );
// }

// /* === Helper to replace placeholders dynamically === */
// function renderBodyText(cert) {
//     let template =
//         cert.bodyText ||
//         `This is to certify that [name] has born on [dob] and have following details
// Present Address [present_address] Guardian [guardian] Admission No [admission_no]
// Roll No [roll_no] [class] [section] Gender [gender] Admission Date [admission_date]
// Category [category] Cast [cast] Father Name [father_name] Mother Name [mother_name]
// Religion [religion] Email [email] Phone [phone]
// Medical History [Medical History]
// We wish best of luck for future endeavors.`;

//     const replacements = {
//         name: cert.studentName || "",
//         dob: cert.dob || "",
//         present_address: cert.presentAddress || "",
//         guardian: cert.guardian || "",
//         created_at: cert.created_at || "",
//         admission_no: cert.admissionNo || "",
//         roll_no: cert.rollNo || "",
//         class: cert.className || "",
//         section: cert.section || "",
//         gender: cert.gender || "",
//         admission_date: cert.admissionDate || "",
//         category: cert.category || "",
//         cast: cert.cast || "",
//         father_name: cert.fatherName || "",
//         mother_name: cert.motherName || "",
//         religion: cert.religion || "",
//         email: cert.email || "",
//         phone: cert.phone || "",
//         "Medical History": cert.medicalHistory || "",
//     };

//     Object.entries(replacements).forEach(([k, v]) => {
//         const regex = new RegExp(`\\[${k}\\]`, "gi");
//         template = template.replace(regex, v);
//     });

//     return template;
// }

