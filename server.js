const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// API Key for CricAPI (you'll need to get a new one)
const API_KEY = 'YOUR_API_KEY_HERE';
const BASE_URL = 'https://api.cricapi.com/v1';

// Cache for storing match data
let matchesCache = [];
let lastUpdated = null;
const CACHE_DURATION = 30 * 1000; // 30 seconds

// Function to fetch matches from API
async function fetchMatches() {
  try {
    const response = await fetch(`${BASE_URL}/matches?apikey=${API_KEY}&offset=0`);
    const data = await response.json();
    
    if (data.status === 'success') {
      matchesCache = data.data;
      lastUpdated = Date.now();
      return matchesCache;
    }
    return [];
  } catch (error) {
    console.error('Error fetching matches:', error);
    return [];
  }
}

// WebSocket connection
io.on('connection', (socket) => {
  console.log('New client connected');
  
  // Send initial data
  if (matchesCache.length > 0) {
    socket.emit('matches', matchesCache);
  }
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Update matches every 30 seconds
setInterval(async () => {
  await fetchMatches();
  io.emit('matches', matchesCache);
}, CACHE_DURATION);

// Initial fetch
fetchMatches().then(() => {
  console.log('Initial matches loaded');
});

// API endpoint to get matches
app.get('/api/matches', async (req, res) => {
  try {
    if (!lastUpdated || (Date.now() - lastUpdated > CACHE_DURATION)) {
      await fetchMatches();
    }
    res.json(matchesCache);
  } catch (error) {
    console.error('Error getting matches:', error);
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// Serve the main page
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
