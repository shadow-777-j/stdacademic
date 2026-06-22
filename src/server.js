const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5001; 

// Middleware
app.use(cors());
app.use(express.json());

// Simple Test Route
app.get('/api/greet', (req, res) => {
    res.json({ message: "Hello from the backend, bro! The connection works." });
});

app.listen(PORT, () => {
    console.log(`Backend server is spinning on http://localhost:${PORT}`);
});