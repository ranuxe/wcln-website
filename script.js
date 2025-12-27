const API_KEY = "https://cricketdata.org/"; 
const URL = "https://api.cricapi.com/v1/currentMatches";

async function fetchScores() {
    const container = document.getElementById('matches-container');
    const loader = document.getElementById('loading');

    try {
        // Simple 1-minute cache to save API hits
        const cached = localStorage.getItem('wcln_scores');
        const lastTime = localStorage.getItem('wcln_time');
        const now = Date.now();

        if (cached && lastTime && (now - lastTime < 60000)) {
            renderMatches(JSON.parse(cached));
            loader.style.display = 'none';
            return;
        }

        const res = await fetch(`${URL}?apikey=${API_KEY}&offset=0`);
        const data = await res.json();

        if (data.status === "success") {
            localStorage.setItem('wcln_scores', JSON.stringify(data.data));
            localStorage.setItem('wcln_time', now);
            renderMatches(data.data);
        }
        loader.style.display = 'none';

    } catch (e) {
        loader.innerText = "Live updates paused.";
    }
}

function renderMatches(matches) {
    const container = document.getElementById('matches-container');
    container.innerHTML = "";

    matches.forEach(m => {
        if(m.matchEnded) return; // Skip finished games

        const div = document.createElement('div');
        div.className = 'card';
        
        let score = "Match not started";
        if(m.score && m.score.length > 0) {
            score = `${m.score[0].r}/${m.score[0].w} (${m.score[0].o} ov)`;
            if(m.score[1]) score += ` vs ${m.score[1].r}/${m.score[1].w} (${m.score[1].o} ov)`;
        }

        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; color:#94a3b8; font-size:0.8rem;">
                <span>${m.matchType.toUpperCase()}</span>
                <span>${new Date(m.dateTimeGMT).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
            </div>
            <h3 style="margin:10px 0;">${m.name}</h3>
            <div style="font-size:1.4rem; color:#ffcc00; font-weight:bold;">${score}</div>
            <div style="margin-top:10px; color:#22c55e;">${m.status}</div>
        `;
        container.appendChild(div);
    });

    if(matches.length === 0) container.innerHTML = "No live matches found.";
}

fetchScores();
setInterval(fetchScores, 60000); // Auto-refresh 60s