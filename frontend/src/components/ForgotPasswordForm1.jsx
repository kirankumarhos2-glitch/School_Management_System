import React, { useState } from "react";
import API from "../api";
import { API_KEY } from "./LoginForm";

function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(1); // 1 = send OTP, 2 = verify + reset
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await API.post("/forgot-password", { email }, {
        headers: { "X-API-KEY": API_KEY },
      });
      setMessage(response.data.message || "OTP sent to your email.");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
  
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }
  
    try {
      const response = await API.post(
        "/reset-password",
        {
          email,
          otp,
          new_password: newPassword,
          new_password_confirmation: confirmPassword, // 👈 MUST MATCH BACKEND EXPECTATION
        },
        {
          headers: { "X-API-KEY": API_KEY },
        }
      );
  
      setMessage(response.data.message || "Password reset successful!");
      setStep(1); // maybe go back to login
    } catch (err) {
      setError(err.response?.data?.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };
  
  

  return (
    <div style={{ maxWidth: 400, margin: "80px auto" }}>
      {step === 1 && (
        <form onSubmit={handleSendOtp}>
          <h4>Forgot Password</h4>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="inputFields"
            style={{ width: "100%", marginTop: 20 }}
          />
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
            }}
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
          {error && <p style={{ color: "red" }}>{error}</p>}
          {message && <p style={{ color: "green" }}>{message}</p>}
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleResetPassword}>
          <h4>Reset Password</h4>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className="inputFields"
            style={{ width: "100%", marginTop: 20 }}
          />
     <label>Password</label>
<input
  type="password"
  value={newPassword}
  onChange={(e) => setNewPassword(e.target.value)}
  required
/>

<label>Confirm Password</label>
<input
  type="password"
  value={confirmPassword}
  onChange={(e) => setConfirmPassword(e.target.value)}
  required
/>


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
            }}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
          {error && <p style={{ color: "red" }}>{error}</p>}
          {message && <p style={{ color: "green" }}>{message}</p>}
        </form>
      )}

      {step === 3 && (
        <div>
          <h4>Password reset successful!</h4>
          <p>You can now <a href="/login">login</a> with your new password.</p>
        </div>
      )}
    </div>
  );
}

export default ForgotPasswordForm;
