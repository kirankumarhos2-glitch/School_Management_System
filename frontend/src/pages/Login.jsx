// src/pages/Login.jsx

import React from 'react';
import { useTheme } from '@mui/material/styles';
import LoginForm from '../components/LoginForm';
import loginImg from '../images/illustration.png';
import or from '../images/or.png';
import '../Login.css';
import API from "../api";

export default function Login({ setAuthenticated }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // === Styles ===
  const styles = {
    container: {
      backgroundColor: isDark ? '#121212' : '#f5f5f5',
      color: isDark ? '#ffffff' : '#000000',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    box: {
      backgroundColor: isDark ? '#1e1e1e' : '#ffffff',
      boxShadow: isDark
        ? '0px 0px 12px rgba(255, 255, 255, 0.05)'
        : '0px 0px 12px rgba(0, 0, 0, 0.1)',
      borderRadius: 12,
      padding: '30px 20px',
      width: '100%',
      maxWidth: 950,
    },
    heading: {
      color: isDark ? '#B39DFF' : '#8966F9',
      fontSize: 32,
      fontWeight: 500,
      marginBottom: 20,
    },
    loginImage: {
      maxWidth: '100%',
      filter: isDark ? 'brightness(0.8)' : 'none',
    },
    orImage: {
      width: '80%',
      display: 'block',
      margin: '15px auto',
      filter: isDark ? 'brightness(0.7)' : 'none',
    },
    signUpText: {
      color: isDark ? '#90caf9' : '#3f51b5',
      cursor: 'pointer',
      fontWeight: 500,
    },
    formContainer: {
      width: '100%',
      maxWidth: 400,
    },
    descriptionText: {
      textAlign: 'center',
      marginTop: 10,
      color: isDark ? '#ccc' : '#333',
    },
  };

  // === Render ===
  return (
    <div className="loginMainDiv" style={styles.container}>
      <div className="LoginBox" style={styles.box}>
        <div className="row">
          {/* Left Illustration */}
          <div className="col-sm-12 col-md-12 col-lg-6 d-flex justify-content-center align-items-center">
            <img
              src={loginImg}
              alt="Login Illustration"
              style={styles.loginImage}
              onError={(e) =>
                (e.target.src = 'https://via.placeholder.com/400x300?text=Login+Image')
              }
            />
          </div>

          {/* Right Login Section */}
          <div className="col-sm-12 col-md-12 col-lg-6 d-flex justify-content-center align-items-center flex-column">
            <h3 style={styles.heading}>Login</h3>

            <div style={styles.formContainer}>
              <LoginForm setAuthenticated={setAuthenticated} />

              {/* OR Divider Image */}
              <img
                src={or}
                alt="OR divider"
                style={styles.orImage}
                onError={(e) =>
                  (e.target.src = 'https://via.placeholder.com/300x30?text=OR')
                }
              />

              {/* Sign Up Prompt */}
              <p style={styles.descriptionText}>
                Don’t have an account?{' '}
                <span style={styles.signUpText}>Sign up</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
