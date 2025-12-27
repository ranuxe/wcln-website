// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const tabBtns = document.querySelectorAll('.tab-btn');
const rankingTabs = document.querySelectorAll('.rankings-tab');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navMenu = document.querySelector('.main-nav');
const lastUpdatedEl = document.getElementById('last-updated');

// Initialize Socket.IO connection
const socket = io();

// Sample data for demonstration
const sampleMatches = [
  {
    id: '1',
    status: 'Live',
    tournament: 'ICC World Test Championship',
    teams: [
      { name: 'Australia', code: 'AUS', score: '320/6', overs: '85.2' },
      { name: 'India', code: 'IND', score: '289/10', overs: '78.5' }
    ],
    venue: 'The Oval, London',
    matchType: 'Test',
    matchNumber: 'Final',
    startTime: '2025-06-07T10:00:00Z',
    currentInnings: 'Australia 2nd Innings',
    matchState: 'Day 3: 2nd Session',
    result: null
  },
  {
    id: '2',
    status: 'Upcoming',
    tournament: 'ICC Men\'s T20 World Cup',
    teams: [
      { name: 'England', code: 'ENG' },
      { name: 'Pakistan', code: 'PAK' }
    ],
    venue: 'Melbourne Cricket Ground',
    matchType: 'T20',
    matchNumber: '1st Semi-Final',
    startTime: '2025-11-13T08:30:00Z',
    result: null
  },
  {
    id: '3',
    status: 'Completed',
    tournament: 'Asia Cup',
    teams: [
      { name: 'Sri Lanka', code: 'SL', score: '223/10', overs: '45' },
      { name: 'Bangladesh', code: 'BAN', score: '268/9', overs: '50' }
    ],
    venue: 'Dubai International Stadium',
    matchType: 'ODI',
    matchNumber: 'Final',
    startTime: '2025-09-17T15:30:00Z',
    result: 'Bangladesh won by 45 runs',
    playerOfMatch: 'Shakib Al Hasan (BAN)'
  }
];

// Format date to local time
function formatDate(dateString) {
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  };
  return new Date(dateString).toLocaleString('en-US', options);
}

// Format time remaining
function getTimeRemaining(endTime) {
  const total = Date.parse(endTime) - Date.parse(new Date());
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  
  return {
    total,
    days,
    hours,
    minutes,
    seconds
  };
}

// Update match cards
function updateMatchCards(matches) {
  const liveMatchesContainer = document.getElementById('live-matches');
  const upcomingMatchesContainer = document.getElementById('upcoming-matches');
  const tickerContainer = document.getElementById('ticker-matches');
  
  // Clear existing content
  liveMatchesContainer.innerHTML = '';
  upcomingMatchesContainer.innerHTML = '';
  tickerContainer.innerHTML = '';
  
  // Filter and sort matches
  const liveMatches = matches.filter(match => match.status === 'Live').sort((a, b) => {
    // Sort by match importance (e.g., finals first) or by start time
    return new Date(a.startTime) - new Date(b.startTime);
  });
  
  const upcomingMatches = matches.filter(match => match.status === 'Upcoming').sort((a, b) => {
    return new Date(a.startTime) - new Date(b.startTime);
  });
  
  // Update live matches
  if (liveMatches.length > 0) {
    liveMatches.forEach(match => {
      liveMatchesContainer.appendChild(createMatchCard(match));
      tickerContainer.appendChild(createTickerMatch(match));
    });
  } else {
    liveMatchesContainer.innerHTML = `
      <div class="no-matches">
        <i class="fas fa-tv"></i>
        <p>No live matches at the moment</p>
        <p class="small">Check back later for live action!</p>
      </div>
    `;
  }
  
  // Update upcoming matches
  if (upcomingMatches.length > 0) {
    upcomingMatches.forEach(match => {
      upcomingMatchesContainer.appendChild(createMatchCard(match));
    });
  } else {
    upcomingMatchesContainer.innerHTML = `
      <div class="no-matches">
        <i class="far fa-calendar-alt"></i>
        <p>No upcoming matches scheduled</p>
        <p class="small">Check back later for updates</p>
      </div>
    `;
  }
  
  // Update last updated time
  lastUpdatedEl.textContent = 'Just now';
  
  // Start auto-refresh for live matches
  startAutoRefresh();
}

// Create match card element
function createMatchCard(match) {
  const card = document.createElement('div');
  card.className = `match-card ${match.status.toLowerCase()}`;
  
  // Create match header
  const header = document.createElement('div');
  header.className = 'match-header';
  
  const tournament = document.createElement('div');
  tournament.className = 'match-tournament';
  tournament.textContent = match.tournament;
  
  const status = document.createElement('div');
  status.className = `match-status status-${match.status.toLowerCase()}`;
  status.textContent = match.status;
  
  header.appendChild(tournament);
  header.appendChild(status);
  
  // Create teams section
  const teams = document.createElement('div');
  teams.className = 'match-teams';
  
  match.teams.forEach((team, index) => {
    const teamEl = document.createElement('div');
    teamEl.className = 'team';
    
    const teamInfo = document.createElement('div');
    teamInfo.className = 'team-info';
    
    const flag = document.createElement('img');
    flag.className = 'team-flag';
    flag.src = `https://flagcdn.com/w40/${getCountryCode(team.code)}.png`;
    flag.alt = team.code;
    
    const name = document.createElement('div');
    name.className = 'team-name';
    name.textContent = team.name;
    
    teamInfo.appendChild(flag);
    teamInfo.appendChild(name);
    
    const score = document.createElement('div');
    score.className = 'team-score';
    score.textContent = team.score || '';
    
    teamEl.appendChild(teamInfo);
    teamEl.appendChild(score);
    teams.appendChild(teamEl);
  });
  
  // Create match details
  const details = document.createElement('div');
  details.className = 'match-details';
  
  if (match.venue) {
    const venue = document.createElement('div');
    venue.className = 'match-venue';
    venue.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${match.venue}`;
    details.appendChild(venue);
  }
  
  const time = document.createElement('div');
  time.className = 'match-time';
  
  if (match.status === 'Live' && match.currentInnings) {
    time.innerHTML = `<i class="fas fa-circle live-pulse"></i> ${match.currentInnings}`;
  } else if (match.status === 'Upcoming') {
    time.innerHTML = `<i class="far fa-clock"></i> ${formatDate(match.startTime)}`;
  } else if (match.status === 'Completed') {
    time.innerHTML = `<i class="fas fa-trophy"></i> ${match.result}`;
    if (match.playerOfMatch) {
      const pom = document.createElement('div');
      pom.className = 'player-of-match';
      pom.innerHTML = `<i class="fas fa-star"></i> ${match.playerOfMatch}`;
      details.appendChild(pom);
    }
  }
  
  details.appendChild(time);
  
  // Assemble the card
  card.appendChild(header);
  card.appendChild(teams);
  card.appendChild(details);
  
  return card;
}

// Create ticker match element
function createTickerMatch(match) {
  const tickerMatch = document.createElement('div');
  tickerMatch.className = 'ticker-match';
  
  const team1 = match.teams[0];
  const team2 = match.teams[1];
  
  tickerMatch.innerHTML = `
    <span class="ticker-teams">${team1.code} vs ${team2.code}</span>
    <span class="ticker-score">
      ${team1.score ? team1.score : '-'} & ${team2.score ? team2.score : '-'}
    </span>
    <span class="ticker-venue">• ${match.venue}</span>
  `;
  
  return tickerMatch;
}

// Get country code for flag
function getCountryCode(teamCode) {
  const countryCodes = {
    'AFG': 'af', 'AUS': 'au', 'BAN': 'bd', 'ENG': 'gb-eng', 'IND': 'in',
    'IRE': 'ie', 'NZ': 'nz', 'PAK': 'pk', 'SA': 'za', 'SL': 'lk',
    'WI': 'wc', 'ZIM': 'zw', 'NED': 'nl', 'SCO': 'gb-sct', 'UAE': 'ae',
    'USA': 'us', 'OMN': 'om', 'PNG': 'pg', 'NAM': 'na', 'NEP': 'np',
    'SCO': 'gb-sct', 'UAE': 'ae', 'USA': 'us', 'OMA': 'om', 'NAM': 'na'
  };
  
  return countryCodes[teamCode] || 'xx';
}

// Start auto-refresh for live matches
function startAutoRefresh() {
  // In a real app, this would be handled by WebSocket
  setInterval(() => {
    const now = new Date();
    lastUpdatedEl.textContent = `Last updated: ${now.toLocaleTimeString()}`;
  }, 30000); // Update every 30 seconds
}

// Handle navigation
function handleNavClick(e) {
  e.preventDefault();
  const targetSection = this.getAttribute('data-section');
  
  // Update active nav link
  navLinks.forEach(link => link.classList.remove('active'));
  this.classList.add('active');
  
  // Show target section
  sections.forEach(section => {
    section.classList.remove('active');
    if (section.id === `${targetSection}-section`) {
      section.classList.add('active');
    }
  });
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Handle tab switching
function handleTabClick(e) {
  e.preventDefault();
  const format = this.getAttribute('data-format');
  
  // Update active tab
  tabBtns.forEach(btn => btn.classList.remove('active'));
  this.classList.add('active');
  
  // In a real app, this would fetch data for the selected format
  console.log(`Switched to ${format} format`);
}

// Handle ranking tab switching
function handleRankingTabClick(e) {
  e.preventDefault();
  const type = this.getAttribute('data-type');
  
  // Update active tab
  rankingTabs.forEach(tab => tab.classList.remove('active'));
  this.classList.add('active');
  
  // In a real app, this would fetch ranking data for the selected type
  console.log(`Loading ${type} rankings`);
  
  // Update rankings content
  const rankingsContent = document.getElementById('rankings-content');
  rankingsContent.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <p>Loading ${type} rankings...</p>
    </div>
  `;
  
  // Simulate API call
  setTimeout(() => {
    updateRankings(type);
  }, 800);
}

// Update rankings table
function updateRankings(type) {
  const rankingsContent = document.getElementById('rankings-content');
  
  // Sample data - in a real app, this would come from an API
  const sampleRankings = {
    teams: [
      { rank: 1, team: 'Australia', matches: 23, points: 2764, rating: 120 },
      { rank: 2, team: 'India', matches: 32, points: 3799, rating: 119 },
      { rank: 3, team: 'England', matches: 30, points: 3511, rating: 117 },
      { rank: 4, team: 'South Africa', matches: 22, points: 2536, rating: 115 },
      { rank: 5, team: 'New Zealand', matches: 26, points: 2966, rating: 114 }
    ],
    batsmen: [
      { rank: 1, player: 'Joe Root', country: 'ENG', rating: 923 },
      { rank: 2, player: 'Marnus Labuschagne', country: 'AUS', rating: 915 },
      { rank: 3, player: 'Steve Smith', country: 'AUS', rating: 911 },
      { rank: 4, player: 'Kane Williamson', country: 'NZ', rating: 883 },
      { rank: 5, player: 'Babar Azam', country: 'PAK', rating: 879 }
    ],
    bowlers: [
      { rank: 1, player: 'Pat Cummins', country: 'AUS', rating: 900 },
      { rank: 2, player: 'Ravichandran Ashwin', country: 'IND', rating: 879 },
      { rank: 3, player: 'Kagiso Rabada', country: 'SA', rating: 854 },
      { rank: 4, player: 'James Anderson', country: 'ENG', rating: 843 },
      { rank: 5, player: 'Shaheen Afridi', country: 'PAK', rating: 827 }
    ],
    'all-rounders': [
      { rank: 1, player: 'Ravindra Jadeja', country: 'IND', rating: 469 },
      { rank: 2, player: 'Ben Stokes', country: 'ENG', rating: 431 },
      { rank: 3, player: 'Shakib Al Hasan', country: 'BAN', rating: 409 },
      { rank: 4, player: 'Jason Holder', country: 'WI', rating: 387 },
      { rank: 5, player: 'Ravichandran Ashwin', country: 'IND', rating: 375 }
    ]
  };
  
  const rankings = sampleRankings[type] || [];
  
  if (rankings.length === 0) {
    rankingsContent.innerHTML = '<p>No rankings available</p>';
    return;
  }
  
  // Create table
  const table = document.createElement('table');
  table.className = 'ranking-table';
  
  // Create table header
  const thead = document.createElement('thead');
  let headerRow = '<tr>';
  
  if (type === 'teams') {
    headerRow += `
      <th>Rank</th>
      <th>Team</th>
      <th>Matches</th>
      <th>Points</th>
      <th>Rating</th>
    `;
  } else {
    headerRow += `
      <th>Rank</th>
      <th>Player</th>
      <th>Team</th>
      <th>Rating</th>
    `;
  }
  
  headerRow += '</tr>';
  thead.innerHTML = headerRow;
  
  // Create table body
  const tbody = document.createElement('tbody');
  
  rankings.forEach(item => {
    const row = document.createElement('tr');
    
    if (type === 'teams') {
      row.innerHTML = `
        <td class="rank">${item.rank}</td>
        <td class="team-cell">
          <img src="https://flagcdn.com/w20/${getCountryCode(item.team.split(' ')[0].toUpperCase())}.png" 
               alt="${item.team}" class="team-flag">
          <span>${item.team}</span>
        </td>
        <td>${item.matches}</td>
        <td>${item.points}</td>
        <td class="rating">${item.rating}</td>
      `;
    } else {
      row.innerHTML = `
        <td class="rank">${item.rank}</td>
        <td>${item.player}</td>
        <td class="team-cell">
          <img src="https://flagcdn.com/w20/${getCountryCode(item.country)}.png" 
               alt="${item.country}" class="team-flag">
          <span>${item.country}</span>
        </td>
        <td class="rating">${item.rating}</td>
      `;
    }
    
    tbody.appendChild(row);
  });
  
  table.appendChild(thead);
  table.appendChild(tbody);
  
  rankingsContent.innerHTML = '';
  rankingsContent.appendChild(table);
}

// Initialize the app
function init() {
  // Set up event listeners
  navLinks.forEach(link => link.addEventListener('click', handleNavClick));
  tabBtns.forEach(btn => btn.addEventListener('click', handleTabClick));
  rankingTabs.forEach(tab => tab.addEventListener('click', handleRankingTabClick));
  
  // Mobile menu toggle
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }
  
  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.main-nav') && !e.target.closest('.mobile-menu-btn')) {
      navMenu.classList.remove('active');
    }
  });
  
  // Initialize with sample data
  updateMatchCards(sampleMatches);
  updateRankings('teams');
  
  // Set up WebSocket connection for real-time updates
  setupWebSocket();
}

// Set up WebSocket connection
function setupWebSocket() {
  // Listen for connection
  socket.on('connect', () => {
    console.log('Connected to WebSocket server');
  });
  
  // Listen for disconnection
  socket.on('disconnect', () => {
    console.log('Disconnected from WebSocket server');
  });
  
  // Listen for match updates
  socket.on('matches', (matches) => {
    console.log('Received match updates:', matches);
    // In a real app, you would update the UI with the new match data
    // updateMatchCards(matches);
  });
  
  // Handle errors
  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });
}

// Initialize the app when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
