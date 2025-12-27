// Function to switch tabs
function showTab(id) {
    document.querySelectorAll('.rank-section').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    
    document.getElementById(id).style.display = 'block';
    event.target.classList.add('active');
}

// MOCK DATA (Replace this with real API fetch if you buy a paid plan later)
// Data sourced from current ICC Rankings (Dec 2025)
const rankingsData = {
    teams: [
        { pos: 1, name: "India", rating: 121 },
        { pos: 2, name: "New Zealand", rating: 113 },
        { pos: 3, name: "Australia", rating: 109 },
        { pos: 4, name: "Pakistan", rating: 105 },
        { pos: 5, name: "Sri Lanka", rating: 100 },
        { pos: 6, name: "South Africa", rating: 98 },
        { pos: 7, name: "Afghanistan", rating: 95 },
        { pos: 8, name: "England", rating: 86 },
        { pos: 9, name: "West Indies", rating: 77 },
        { pos: 10, name: "Bangladesh", rating: 76 }
    ],
    batting: [
        { pos: 1, name: "Rohit Sharma", team: "IND", rating: 781 },
        { pos: 2, name: "Virat Kohli", team: "IND", rating: 773 },
        { pos: 3, name: "Daryl Mitchell", team: "NZ", rating: 766 },
        { pos: 4, name: "Ibrahim Zadran", team: "AFG", rating: 764 },
        { pos: 5, name: "Shubman Gill", team: "IND", rating: 723 }
    ],
    bowling: [
        { pos: 1, name: "Keshav Maharaj", team: "SA", rating: 695 },
        { pos: 2, name: "Josh Hazlewood", team: "AUS", rating: 688 },
        { pos: 3, name: "Adam Zampa", team: "AUS", rating: 686 },
        { pos: 4, name: "Mohammed Siraj", team: "IND", rating: 670 },
        { pos: 5, name: "Jasprit Bumrah", team: "IND", rating: 665 }
    ]
};

// Render Functions
function renderTable(tableId, data) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    tbody.innerHTML = "";
    
    data.forEach(item => {
        let row = `<tr>
            <td class="${item.pos === 1 ? 'rank-1' : ''}">${item.pos}</td>
            <td>${item.name}</td>`;
        
        if(item.team) row += `<td>${item.team}</td>`;
        row += `<td>${item.rating}</td></tr>`;
        
        tbody.innerHTML += row;
    });
}

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    renderTable('odi-team-table', rankingsData.teams);
    renderTable('odi-bat-table', rankingsData.batting);
    renderTable('odi-bowl-table', rankingsData.bowling);
});