import React from 'react';
import { Grid, Paper, Box, Typography } from '@mui/material';
import PieChartIcon from '@mui/icons-material/PieChart';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// --- Placeholder Data & Colors ---
// Define the data for the pie chart
const chartData = [
  { name: 'Tuition Fee', value: 45000 },
  { name: 'Hostel Fee', value: 12000 },
  { name: 'Library Fine', value: 500 },
  { name: 'Exam Fee', value: 3000 },
];

// Define colors for the chart segments
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
// ---------------------------------

const FeeDistributionChart = () => (
    // Note: The original Grid item had wide width props. Adjusting 'width' for standard display.
    <Grid item xs={12} md={6}>
        <Paper 
            elevation={3} 
            sx={{ 
                p: 3, 
                borderRadius: 2, 
                height: 'auto', // Use 'auto' or specific pixel height for better control
                width: '100%', 
                minHeight: 400, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center' 
            }}
        >
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, width: '100%' }}>
                <PieChartIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">Fee Distribution</Typography>
            </Box>
            
            {/* Chart Area */}
            <Box sx={{ width: '100%', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50} // Creates the donut hole
                            outerRadius={90}
                            fill="#8884d8" // Default fill, but cells override it
                            paddingAngle={5} // Spacing between slices
                            dataKey="value"
                        >
                            {/* Map over data to assign a color to each slice */}
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        
                        {/* Tooltip shows the dollar value on hover */}
                        <Tooltip formatter={(value) => `$${value}`} />
                        
                        {/* Legend is placed below the chart */}
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
            </Box>
            
            {/* Footer Caption */}
            <Typography variant="caption" color="text.secondary" align="center" mt={2}>
                Breakdown of current pending dues.
            </Typography>
        </Paper>
    </Grid>
);

export default FeeDistributionChart;