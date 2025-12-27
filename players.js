const API_KEY = "YOUR_API_KEY"; // Same key as index.js
const PLAYER_URL = "https://api.cricapi.com/v1/players";

async function searchPlayer() {
    const query = document.getElementById('player-input').value;
    const resDiv = document.getElementById('results');
    
    if (!query) return;
    resDiv.innerHTML = "Searching...";

    try {
        const res = await fetch(`${PLAYER_URL}?apikey=${API_KEY}&offset=0&search=${query}`);
        const data = await res.json();

        resDiv.innerHTML = "";
        
        if (data.data && data.data.length > 0) {
            data.data.forEach(p => {
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <h3 style="color:#ffcc00; margin:0;">${p.name}</h3>
                    <p style="color:#94a3b8; margin:5px 0;">${p.country}</p>
                `;
                resDiv.appendChild(card);
            });
        } else {
            resDiv.innerHTML = "No players found.";
        }
    } catch (e) {
        resDiv.innerHTML = "Error fetching player data.";
    }
}