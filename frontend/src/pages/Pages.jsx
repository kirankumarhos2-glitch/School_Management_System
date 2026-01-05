import React from 'react';
import { Typography } from '@mui/material';

export function Dashboard() {
  return (
    <>
      <h1>hello world</h1>
    </>
  );
}

export function Products() {
  return (
    <>
      <Typography variant="h4" gutterBottom>Products</Typography>
      <Typography>
        Manage and track your product inventory here.
      </Typography>
    </>
  );
}



export function Settings() {
  return (
    <>
      <Typography variant="h4" gutterBottom>Settings</Typography>
      <Typography>
        Change your preferences and application settings.
      </Typography>
    </>
  );
}

export function Logout() {
  return (
    <>
      <Typography variant="h4" gutterBottom>Logout</Typography>
      <Typography>
        You have been logged out successfully.
      </Typography>
    </>
  );
}
