/* admin.js - Admin Dashboard & Sorting Logic */

// State
let localQueue = []; 
let sortState = {
    column: 'priority', // Default Sort Column
    direction: 'desc'   // Default: High Priority to Low
};

// 1. Fetch Data (Used on Load or explicit Refresh)
function fetchQueue() {
    fetch('/api/queue')
        .then(res => res.json())
        .then(data => {
            localQueue = data.queue; // Save data
            recalculateStats();      // Calculate stats client-side
            applySortAndRender();    // Sort locally and render
        })
        .catch(err => console.error(err));
}

// 2. Client-Side Sorting Logic
window.handleSort = function(column) {
    // If clicking the same column, toggle direction
    if (sortState.column === column) {
        sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
    } else {
        // New column defaults
        sortState.column = column;
        sortState.direction = column === 'injury' ? 'asc' : 'desc';
    }
    applySortAndRender(); // Only sort when USER clicks the header
};

function applySortAndRender() {
    // Clone array to avoid messing up the current visual order until we are ready
    let sortedData = [...localQueue];

    sortedData.sort((a, b) => {
        // Fallback: Use pain if priority is missing (handles server mismatch)
        let valA = a[sortState.column]; 
        let valB = b[sortState.column];
        
        // Safety check
        if (sortState.column === 'priority') {
            valA = a.priority ?? a.pain;
            valB = b.priority ?? b.pain;
        }

        // Case insensitive sort for strings
        if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }

        if (valA < valB) return sortState.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortState.direction === 'asc' ? 1 : -1;
        return 0;
    });

    // Update the "localQueue" to match the new sorted order
    localQueue = sortedData;
    
    renderTable();
    updateSortIcons();
}

function updateSortIcons() {
    document.querySelectorAll('th i').forEach(icon => icon.className = 'fa-solid fa-sort');
    
    const headers = document.querySelectorAll('th');
    let targetIndex = -1;
    if(sortState.column === 'id') targetIndex = 0;
    if(sortState.column === 'injury') targetIndex = 1;
    if(sortState.column === 'pain') targetIndex = 2;
    if(sortState.column === 'priority') targetIndex = 3;

    if(targetIndex > -1) {
        const icon = headers[targetIndex].querySelector('i');
        icon.className = sortState.direction === 'asc' ? 'fa-solid fa-sort-up' : 'fa-solid fa-sort-down';
        
        headers.forEach(h => h.style.color = '#555');
        headers[targetIndex].style.color = 'var(--color-teal)';
    }
}

// 3. Render Table (Draws exactly what is in localQueue, NO sorting)
function renderTable() {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    localQueue.forEach(p => {
        const currentPriority = p.priority ?? p.pain;

        // Visual Logic based on PRIORITY
        let details = {};
        if (currentPriority >= 8) details = { label: 'HIGH', class: 'bg-red', row: 'row-high' };
        else if (currentPriority >= 4) details = { label: 'MED', class: 'bg-amber', row: 'row-med' };
        else details = { label: 'LOW', class: 'bg-green', row: 'row-low' };

        const tr = document.createElement('tr');
        tr.className = details.row;
        
        tr.innerHTML = `
            <td><strong>${p.id}</strong></td>
            <td>${p.injury}</td>
            <td>${p.pain}/10</td>
            <td>
                <span class="badge ${details.class}">${details.label} (${currentPriority})</span>
            </td>
            <td style="text-align: right;">
                <button class="action-btn" onclick="modifyPriority(${p.id}, -1)" title="Lower Priority">-</button>
                <button class="action-btn" onclick="modifyPriority(${p.id}, 1)" title="Raise Priority">+</button>
                <button class="btn-discharge" onclick="dischargePatient(${p.id})">Discharge</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function recalculateStats() {
    const waiting = localQueue.length;
    // Calculate stats based on current local data
    const urgent = localQueue.filter(p => (p.priority ?? p.pain) >= 8).length;
    
    document.getElementById('stat-waiting').innerText = waiting;
    document.getElementById('stat-urgent').innerText = urgent;
    // Avg wait is mocked for now, but could be calculated if we had timestamps
    document.getElementById('stat-avg').innerText = '12m'; 
}

// 4. Global Actions
window.modifyPriority = function(id, change) {
    // 1. Find patient in local memory
    const patientIndex = localQueue.findIndex(p => p.id === id);
    if (patientIndex === -1) return;

    // 2. Send update to server
    fetch(`/api/patient/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ change })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success) {
            // 3. Update local data manually
            let currentPrio = localQueue[patientIndex].priority ?? localQueue[patientIndex].pain;
            let newPrio = currentPrio + change;
            
            // Apply same clamp logic as server (0-20)
            if (newPrio < 0) newPrio = 0;
            if (newPrio > 20) newPrio = 20;

            localQueue[patientIndex].priority = newPrio;

            // 4. Re-render table without resorting
            // The row stays in the same index, only the number changes.
            renderTable();
            recalculateStats(); 
        }
    })
    .catch(err => console.error(err));
};

window.dischargePatient = function(id) {
    if(confirm('Discharge patient #' + id + '?')) {
        fetch(`/api/patient/${id}`, { method: 'DELETE' })
            .then(() => {
                // Remove from local array
                localQueue = localQueue.filter(p => p.id !== id);
                recalculateStats();
                renderTable(); // Remove row without shuffling others
            })
            .catch(err => console.error(err));
    }
};