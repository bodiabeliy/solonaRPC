const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Serve static files from client directory
app.use(express.static(path.join(__dirname, 'client')));

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🌐 UI Server running at http://localhost:${PORT}`);
    console.log(`📡 Backend API running at http://localhost:5001`);
    console.log(`\n🚀 Open your browser and visit: http://localhost:${PORT}`);
});