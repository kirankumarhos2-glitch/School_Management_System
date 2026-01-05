import React, { useEffect, useState } from "react";
import { BsFillEyeFill } from "react-icons/bs";
import { AiFillEyeInvisible } from "react-icons/ai";
import { useNavigate, Link } from "react-router-dom";
// import axios from "axios";
import ReCAPTCHA from "react-google-recaptcha";
import API from "../api";


// eslint-disable-next-line react-refresh/only-export-components
export const API_KEY = import.meta.env.VITE_API_KEY;
const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;


function LoginForm({ setAuthenticated }) {
  const [eye, setEye] = useState(false);
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
    rememberMe: false,
  });
  const [otp, setOtp] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();


  const handleClick = () => setEye((prev) => !prev);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setLoginData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCaptchaChange = (value) => {
    setCaptchaToken(value);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError(null);
  setLoading(true);

  if (!captchaToken) {
    setError("Please complete the reCAPTCHA.");
    setLoading(false);
    return;
  }

  try {
    const response = await API.post("/login", {
      email: loginData.username,
      password: loginData.password,
      captcha: captchaToken,
    },
     {
    headers: {
      "X-API-KEY": API_KEY,
    },
     });

    if (response.data.mfa_required) {
      setMfaRequired(true);
      return;
    }

    const token = response.data.token;
    const data = response.data.user;

    // alert(data);

    if (!token) {
      setError("Invalid response from server");
      return;
    }

    if (loginData.rememberMe) {
      localStorage.setItem("authToken", token);
    } else {
      sessionStorage.setItem("authToken", token);
    }

    if (data) {
      localStorage.setItem("user", JSON.stringify(data));
    }

    setAuthenticated(true);

    // Convert role to number to handle cases where backend sends "0" as string
    const roleId = Number(data.role);

    // alert(roleId);
switch (roleId) {
  case 0: // Super Admin
    navigate("/dashboard");  
    break;

  case 1: // Admin
    navigate("/dashboard");
    break;

  case 2: // Teacher ✔
    navigate("/Teacherdashboard");
    break;

  case 3: // Student ✔
    navigate("/student-dashboard");
    break;

  case 4: // Parent ✔
    navigate("/parent-dashboard");
    break;

  default:
    navigate("/");
}

  } catch (err) {
    console.error("Login error:", err);
    if (err.response) {
      setError(err.response.data.message || "Invalid credentials.");
    } else {
      setError("An unexpected error occurred.");
    }
  } finally {
    setLoading(false);
  }
};



  const handleOtpSubmit = async (e) => {
  e.preventDefault();
  setError(null);
  setLoading(true);

  try {
    const response = await API.post("/mfa-verify", {
      email: loginData.username,
      otp,
    });

    const token = response.data.token;
    const user = response.data.user; // <-- NEW

    if (!token) {
      setError("Invalid response from server");
      return;
    }

    // Store token
    if (loginData.rememberMe) {
      localStorage.setItem("authToken", token);
    } else {
      sessionStorage.setItem("authToken", token);
    }

    // Store user details (required for dashboard routing)
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    setAuthenticated(true);

    // 🚀 Redirect user based on role
    const roleId = Number(user.role);

switch (roleId) {
  case 0: // Super Admin
    navigate("/dashboard");  
    break;

  case 1: // Admin
    navigate("/dashboard");
    break;

  case 2: // Teacher ✔
    navigate("/Teacherdashboard");
    break;

  case 3: // Student ✔
    navigate("/student-dashboard");
    break;

  case 4: // Parent ✔
    navigate("/parent-dashboard");
    break;

  default:
    navigate("/");
}

  } catch (err) {
    console.error("OTP error:", err);
    setError(err.response?.data?.message || "Failed to verify OTP.");
  } finally {
    setLoading(false);
  }
};

//  useEffect(() => {
//   const token =
//     localStorage.getItem("authToken") || sessionStorage.getItem("authToken");
//   const user = localStorage.getItem("user");

//   if (token && user) {
//     const { role } = JSON.parse(user);
//     const roleId = Number(role);

//     alert(roleId);

//     switch (roleId) {
//       case 0:
//         navigate("/admin-dashboard"); // only if you actually have this route
//         break;
//       case 1:
//         navigate("/student-dashboard");
//         break;
//       case 2:
//         navigate("/teacher-dashboard");
//         break;
//       case 3:
//         navigate("/parent-dashboard");
//         break;
//       // default:
//         // navigate("/dashboard");
//     }
//   }
// }, [navigate]);


  if (mfaRequired) {
    return (
      <form onSubmit={handleOtpSubmit} style={{ maxWidth: 400, margin: "0 auto", paddingTop: "80px" }}>
        <h4>Enter OTP sent to your email</h4>
        <input
          type="text"
          name="otp"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          required
          className="inputFields"
          style={{ width: "100%", marginTop: "20px" }}
        />
        {error && <div className="text-danger mt-3" style={{ color: "red" }}>{error}</div>}
        <button
          type="submit"
          className="formSubmitBtn mt-4"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: "#A084DD",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 400, margin: "0 auto", paddingTop: "80px" }}>
      <label htmlFor="username" className="formlabel">User Name</label>
      <div className="inpfil">
        <input
          type="text"
          id="username"
          name="username"
          className="inputFields"
          placeholder="Enter Username"
          value={loginData.username}
          onChange={handleChange}
          required
        />
      </div>

      <label htmlFor="password" className="formlabel">Password</label>
      <div className="inpfil inppass" style={{ position: "relative" }}>
        <input
          type={eye ? "text" : "password"}
          id="password"
          name="password"
          className="inputFields"
          placeholder="Enter Password"
          value={loginData.password}
          onChange={handleChange}
          required
        />
        <div
          className="eyeicon"
          onClick={handleClick}
          style={{
            position: "absolute",
            right: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            cursor: "pointer",
          }}
        >
          {eye ? <BsFillEyeFill /> : <AiFillEyeInvisible />}
        </div>
      </div>

      <div className="mt-3" style={{ transform: 'scale(0.77)', transformOrigin: '0 0' }}>
        <ReCAPTCHA sitekey={siteKey} onChange={handleCaptchaChange} />
      </div>


      {error && <div className="text-danger mt-3" style={{ color: "red" }}>{error}</div>}

      <div className="remForgot d-flex align-items-center justify-content-between mt-4">
        <div className="form-check">
          <input
            type="checkbox"
            className="form-check-input"
            id="rememberMe"
            name="rememberMe"
            checked={loginData.rememberMe}
            onChange={handleChange}
          />
          <label className="form-check-label" htmlFor="rememberMe">Remember me</label>
        </div>
        <Link to="/forgotPassword" className="forgpass">Forgot Password?</Link>
         {/* navigate("/parent-dashboard"); */}
      </div>

      <button
        type="submit"
        className="formSubmitBtn mt-4"
        disabled={loading}
        style={{
          width: "100%",
          padding: "10px",
          backgroundColor: "#A084DD",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}

export default LoginForm;